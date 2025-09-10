"use client";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { Document, Page, pdfjs } from "react-pdf"
import { PDFDocument, rgb } from "pdf-lib"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { 
  ZoomIn, 
  ZoomOut, 
  ChevronLeft, 
  ChevronRight, 
  Home, 
  Highlighter, 
  Trash2, 
  FileText,
  Search,
  Download,
  BookOpen,
  Palette,
  X,
  Clock,
  Filter,
  ChevronDown
} from "lucide-react"
import Link from "next/link"
import { v4 as uuidv4 } from "uuid"

// Set up PDF.js worker with multiple fallback options
if (typeof window !== 'undefined') {
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    // Primary: Try local worker
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js"
  }

  // Add worker verification and fallback
  const setupPdfWorker = async () => {
    try {
      // Test if local worker is accessible
      const localWorkerTest = await fetch("/pdf.worker.min.js", { method: 'HEAD' })
      if (localWorkerTest.ok) {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js"
        console.log("Using local PDF worker")
        return
      }
    } catch (error) {
      console.warn("Local worker not accessible")
    }

    // Fallback options
    const fallbackUrls = [
      `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`,
      `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`,
      `https://mozilla.github.io/pdf.js/build/pdf.worker.min.js`
    ]

    for (const url of fallbackUrls) {
      try {
        const response = await fetch(url, { method: 'HEAD' })
        if (response.ok) {
          pdfjs.GlobalWorkerOptions.workerSrc = url
          console.log(`Using PDF worker from: ${url}`)
          return
        }
      } catch (error) {
        console.warn(`Failed to access worker at: ${url}`)
      }
    }

    console.error("All PDF worker sources failed")
  }

  setupPdfWorker()
}

interface Highlight {
  uuid: string
  pageNumber: number
  highlightedText: string
  position: {
    x: number
    y: number
    width: number
    height: number
  }
  boundingBox: {
    left: number
    top: number
    right: number
    bottom: number
  }
  color: string
  note?: string
  createdAt: string
}

interface PDFViewerProps {
  pdfUuid: string
}

export function PDFViewerEnhanced({ pdfUuid }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState<number>(1)
  const [scale, setScale] = useState<number>(1.2)
  const [pdfUrl, setPdfUrl] = useState<string>("")
  const [highlights, setHighlights] = useState<Highlight[]>([])
  const [selectedText, setSelectedText] = useState<string>("")
  const [isHighlighting, setIsHighlighting] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>("")
  const [pdfInfo, setPdfInfo] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [filteredHighlights, setFilteredHighlights] = useState<Highlight[]>([])
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false)
  const [downloading, setDownloading] = useState<boolean>(false)
  const [downloadingOriginal, setDownloadingOriginal] = useState<boolean>(false)

  const pageRef = useRef<HTMLDivElement>(null)
  const selectionRef = useRef<Selection | null>(null)

  // Load PDF and highlights
  useEffect(() => {
    const loadPDF = async () => {
      try {
        const token = localStorage.getItem("token")

        // Get PDF file
        const pdfResponse = await fetch(`/api/pdf/${pdfUuid}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!pdfResponse.ok) {
          throw new Error("Failed to load PDF")
        }

        const pdfBlob = await pdfResponse.blob()
        const pdfUrl = URL.createObjectURL(pdfBlob)
        setPdfUrl(pdfUrl)

        // Load highlights
        await loadHighlights()

        setLoading(false)
      } catch (err) {
        setError("Failed to load PDF")
        setLoading(false)
      }
    }

    loadPDF()
  }, [pdfUuid])

  // Filter highlights based on search term
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredHighlights(highlights)
    } else {
      setFilteredHighlights(
        highlights.filter(h => 
          h.highlightedText.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }
  }, [highlights, searchTerm])

  const loadHighlights = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/highlights/${pdfUuid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setHighlights(data.highlights || [])
      }
    } catch (err) {
      console.error("Failed to load highlights:", err)
    }
  }

  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
  }, [])

  const onDocumentLoadError = useCallback((error: Error) => {
    console.error("PDF load error:", error)
    
    // Check if it's a worker error and try to recover
    if (error.message.includes("worker") || error.message.includes("Worker")) {
      console.warn("Worker error detected, attempting recovery...")
      // Try alternative worker source
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`
      setError("PDF worker error. Please refresh the page to try again.")
    } else {
      setError("Failed to load PDF document. Please try refreshing the page.")
    }
    setLoading(false)
  }, [])

  const handleTextSelection = useCallback(() => {
    const selection = window.getSelection()
    if (selection && selection.toString().trim()) {
      const selectedText = selection.toString().trim()
      setSelectedText(selectedText)
      selectionRef.current = selection
      setIsHighlighting(true)
    }
  }, [])

  const createHighlight = async (color = "#ffff00") => {
    if (!selectedText || !selectionRef.current) return

    try {
      const selection = selectionRef.current
      const range = selection.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      const pageElement = pageRef.current

      if (!pageElement) return

      const pageRect = pageElement.getBoundingClientRect()

      // Calculate relative position within the page
      const relativePosition = {
        x: (rect.left - pageRect.left) / pageRect.width,
        y: (rect.top - pageRect.top) / pageRect.height,
        width: rect.width / pageRect.width,
        height: rect.height / pageRect.height,
      }

      const boundingBox = {
        left: rect.left - pageRect.left,
        top: rect.top - pageRect.top,
        right: rect.right - pageRect.left,
        bottom: rect.bottom - pageRect.top,
      }

      const highlightData = {
        uuid: uuidv4(),
        pdfUuid,
        pageNumber,
        highlightedText: selectedText,
        position: relativePosition,
        boundingBox,
        color,
      }

      const token = localStorage.getItem("token")
      const response = await fetch("/api/highlights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(highlightData),
      })

      if (response.ok) {
        const data = await response.json()
        setHighlights((prev) => [...prev, data.highlight])

        // Clear selection
        selection.removeAllRanges()
        setSelectedText("")
        setIsHighlighting(false)
        selectionRef.current = null
      }
    } catch (err) {
      console.error("Failed to create highlight:", err)
    }
  }

  const deleteHighlight = async (highlightUuid: string) => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/highlights/${highlightUuid}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        setHighlights((prev) => prev.filter((h) => h.uuid !== highlightUuid))
      }
    } catch (err) {
      console.error("Failed to delete highlight:", err)
    }
  }

  const cancelHighlight = () => {
    if (selectionRef.current) {
      selectionRef.current.removeAllRanges()
    }
    setSelectedText("")
    setIsHighlighting(false)
    selectionRef.current = null
  }

  const goToPrevPage = useCallback(() => {
    setPageNumber((prev) => Math.max(1, prev - 1))
  }, [])

  const goToNextPage = useCallback(() => {
    setPageNumber((prev) => Math.min(numPages, prev + 1))
  }, [numPages])

  const goToPage = useCallback((page: number) => {
    setPageNumber(page)
  }, [])

  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(3, prev + 0.2))
  }, [])

  const zoomOut = useCallback(() => {
    setScale((prev) => Math.max(0.5, prev - 0.2))
  }, [])

  const getRelativeTime = (dateString: string) => {
    const now = new Date()
    const date = new Date(dateString)
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return "Just now"
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`
    return new Date(dateString).toLocaleDateString()
  }

  const handleDownload = async () => {
    if (downloading) return
    
    setDownloading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/pdf/${pdfUuid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to download PDF")
      }

      const originalPdfBytes = await response.arrayBuffer()
      
      // Create a new PDF with highlights embedded
      const pdfDoc = await PDFDocument.load(originalPdfBytes)
      const pages = pdfDoc.getPages()

      // Group highlights by page
      const highlightsByPage = highlights.reduce((acc, highlight) => {
        if (!acc[highlight.pageNumber]) {
          acc[highlight.pageNumber] = []
        }
        acc[highlight.pageNumber].push(highlight)
        return acc
      }, {} as Record<number, typeof highlights>)

      // Add highlights to each page
      Object.entries(highlightsByPage).forEach(([pageNum, pageHighlights]) => {
        const pageIndex = parseInt(pageNum) - 1
        if (pageIndex >= 0 && pageIndex < pages.length) {
          const page = pages[pageIndex]
          const { width, height } = page.getSize()

          pageHighlights.forEach((highlight) => {
            // Convert highlight color to RGB
            let r = 1, g = 1, b = 0 // Default yellow
            
            if (highlight.color === '#ffff00') { // Yellow
              r = 1; g = 1; b = 0
            } else if (highlight.color === '#90EE90') { // Green
              r = 0.56; g = 0.93; b = 0.56
            } else if (highlight.color === '#FFB6C1') { // Pink
              r = 1; g = 0.71; b = 0.76
            } else if (highlight.color === '#87CEEB') { // Blue
              r = 0.53; g = 0.81; b = 0.92
            }

            // Calculate position and size
            const x = highlight.position.x * width
            const y = height - (highlight.position.y * height) - (highlight.position.height * height)
            const w = highlight.position.width * width
            const h = highlight.position.height * height

            // Draw highlight rectangle
            page.drawRectangle({
              x,
              y,
              width: w,
              height: h,
              color: rgb(r, g, b),
              opacity: 0.3,
            })
          })
        }
      })

      // Save the PDF with highlights
      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `document-with-highlights-${pdfUuid}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error("Download failed:", err)
      setError("Failed to download PDF with highlights")
    } finally {
      setDownloading(false)
    }
  }

  const handleDownloadOriginal = async () => {
    if (downloadingOriginal) return
    
    setDownloadingOriginal(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/pdf/${pdfUuid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to download original PDF")
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `original-document-${pdfUuid}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error("Download failed:", err)
      setError("Failed to download original PDF")
    } finally {
      setDownloadingOriginal(false)
    }
  }

  const currentPageHighlights = highlights.filter((h) => h.pageNumber === pageNumber)

  // Memoize PDF options to prevent unnecessary reloads
  const pdfOptions = useMemo(() => ({
    cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
  }), [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200"></div>
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0 left-0"></div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">Loading PDF...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md border-0 shadow-xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Enhanced Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-40">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button asChild variant="ghost" size="sm" className="hover:bg-blue-50">
                <Link href="/dashboard">
                  <Home className="h-4 w-4 mr-2" />
                  Dashboard
                </Link>
              </Button>
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-xl">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    PDF Viewer
                  </h1>
                  <p className="text-sm text-gray-600">Page {pageNumber} of {numPages}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white/70 rounded-xl px-3 py-2 border border-gray-200/50">
                <Button variant="ghost" size="sm" onClick={zoomOut} className="p-1 h-auto">
                  <ZoomOut className="h-3 w-3" />
                </Button>
                <span className="text-sm font-medium min-w-[60px] text-center text-gray-700">
                  {Math.round(scale * 100)}%
                </span>
                <Button variant="ghost" size="sm" onClick={zoomIn} className="p-1 h-auto">
                  <ZoomIn className="h-3 w-3" />
                </Button>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    disabled={downloading || downloadingOriginal}
                    className="hover:bg-blue-50"
                  >
                    {downloading || downloadingOriginal ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-2" />
                        {downloading ? "Processing..." : "Downloading..."}
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                        <ChevronDown className="h-3 w-3 ml-1" />
                      </>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="border-0 shadow-xl">
                  <DropdownMenuItem 
                    onClick={handleDownload}
                    disabled={downloading || downloadingOriginal}
                    className="cursor-pointer"
                  >
                    <Highlighter className="h-4 w-4 mr-2 text-yellow-600" />
                    <div>
                      <div className="font-medium">With Highlights</div>
                      <div className="text-xs text-gray-500">PDF with embedded annotations</div>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleDownloadOriginal}
                    disabled={downloading || downloadingOriginal}
                    className="cursor-pointer"
                  >
                    <FileText className="h-4 w-4 mr-2 text-gray-600" />
                    <div>
                      <div className="font-medium">Original Document</div>
                      <div className="text-xs text-gray-500">Clean PDF without annotations</div>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* PDF Viewer */}
        <div className="flex-1 overflow-auto">
          <div className="p-6">
            {/* Enhanced Page Navigation */}
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200/50 shadow-lg px-4 py-3 flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={goToPrevPage} 
                  disabled={pageNumber <= 1}
                  className="hover:bg-blue-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">
                    Page {pageNumber} of {numPages}
                  </span>
                </div>

                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={goToNextPage} 
                  disabled={pageNumber >= numPages}
                  className="hover:bg-blue-50 disabled:opacity-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* PDF Document */}
            <div className="flex justify-center">
              <div 
                ref={pageRef} 
                className="relative bg-white shadow-2xl rounded-xl overflow-hidden border border-gray-200/50" 
                onMouseUp={handleTextSelection}
              >
                <Document
                  file={pdfUrl}
                  onLoadSuccess={onDocumentLoadSuccess}
                  onLoadError={onDocumentLoadError}
                  options={pdfOptions}
                  loading={
                    <div className="flex items-center justify-center p-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  }
                >
                  <Page 
                    pageNumber={pageNumber} 
                    scale={scale} 
                    renderTextLayer={true} 
                    renderAnnotationLayer={false}
                    className="react-pdf__Page"
                  />
                </Document>

                {/* Render highlights for current page */}
                {currentPageHighlights.map((highlight) => (
                  <div
                    key={highlight.uuid}
                    className="absolute pointer-events-none"
                    style={{
                      left: `${highlight.position.x * 100}%`,
                      top: `${highlight.position.y * 100}%`,
                      width: `${highlight.position.width * 100}%`,
                      height: `${highlight.position.height * 100}%`,
                      backgroundColor: highlight.color,
                      opacity: 0.3,
                      mixBlendMode: "multiply",
                      borderRadius: "2px",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Sidebar */}
        <div className={`${sidebarCollapsed ? 'w-16' : 'w-96'} bg-white/80 backdrop-blur-md border-l border-gray-200/50 overflow-auto transition-all duration-300`}>
          <div className="p-6">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between mb-6">
              {!sidebarCollapsed && (
                <div className="flex items-center gap-2">
                  <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2 rounded-lg">
                    <Highlighter className="h-4 w-4 text-white" />
                  </div>
                  <span className="font-semibold text-gray-900">Highlights</span>
                </div>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2"
              >
                {sidebarCollapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </Button>
            </div>

            {!sidebarCollapsed && (
              <>
                {/* Highlighting Controls */}
                {isHighlighting && (
                  <Card className="mb-6 border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 animate-fadeIn">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="bg-gradient-to-br from-blue-500 to-indigo-500 p-2 rounded-lg">
                          <Palette className="h-4 w-4 text-white" />
                        </div>
                        <span className="font-semibold text-blue-900">Create Highlight</span>
                      </div>
                      
                      <div className="bg-white/70 rounded-lg p-3 mb-4 border border-blue-200">
                        <p className="text-sm text-gray-700 max-h-20 overflow-y-auto">
                          "{selectedText.substring(0, 150)}{selectedText.length > 150 ? "..." : ""}"
                        </p>
                      </div>
                      
                      <div className="space-y-3">
                        <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">Choose Color</p>
                        <div className="grid grid-cols-2 gap-2">
                          <Button 
                            size="sm" 
                            className="bg-yellow-300 hover:bg-yellow-400 text-yellow-900 border-yellow-400 font-medium rounded-lg shadow-sm hover:shadow-md transition-all duration-200" 
                            onClick={() => createHighlight('#ffff00')}
                          >
                            Yellow
                          </Button>
                          <Button 
                            size="sm" 
                            className="bg-green-300 hover:bg-green-400 text-green-900 border-green-400 font-medium rounded-lg shadow-sm hover:shadow-md transition-all duration-200" 
                            onClick={() => createHighlight('#90EE90')}
                          >
                            Green
                          </Button>
                          <Button 
                            size="sm" 
                            className="bg-pink-300 hover:bg-pink-400 text-pink-900 border-pink-400 font-medium rounded-lg shadow-sm hover:shadow-md transition-all duration-200" 
                            onClick={() => createHighlight('#FFB6C1')}
                          >
                            Pink
                          </Button>
                          <Button 
                            size="sm" 
                            className="bg-blue-300 hover:bg-blue-400 text-blue-900 border-blue-400 font-medium rounded-lg shadow-sm hover:shadow-md transition-all duration-200" 
                            onClick={() => createHighlight('#87CEEB')}
                          >
                            Blue
                          </Button>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full mt-2 border-gray-300 hover:bg-gray-50" 
                          onClick={cancelHighlight}
                        >
                          <X className="h-3 w-3 mr-2" />
                          Cancel
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Search Bar */}
                <div className="mb-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search highlights..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 border-0 bg-white/70 backdrop-blur-sm shadow-sm focus:shadow-md transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Highlights Stats */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold">{highlights.length}</div>
                      <div className="text-blue-100 text-xs">Total</div>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold">{currentPageHighlights.length}</div>
                      <div className="text-green-100 text-xs">This Page</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Highlights List */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Filter className="h-4 w-4 text-gray-500" />
                      {searchTerm ? 'Search Results' : 'All Highlights'}
                    </h3>
                    {searchTerm && (
                      <Badge variant="secondary" className="text-xs">
                        {filteredHighlights.length} found
                      </Badge>
                    )}
                  </div>

                  {filteredHighlights.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Highlighter className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-500 mb-2">
                        {searchTerm ? 'No highlights match your search' : 'No highlights yet'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {searchTerm ? 'Try adjusting your search terms' : 'Select text to create your first highlight'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {filteredHighlights.map((highlight) => (
                        <Card 
                          key={highlight.uuid} 
                          className="border-0 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group"
                          onClick={() => goToPage(highlight.pageNumber)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge 
                                    variant="secondary" 
                                    className="text-xs bg-gray-100 text-gray-700"
                                  >
                                    Page {highlight.pageNumber}
                                  </Badge>
                                  <div 
                                    className="w-3 h-3 rounded border border-gray-200" 
                                    style={{ backgroundColor: highlight.color }} 
                                  />
                                  <div className="flex items-center gap-1 text-xs text-gray-400">
                                    <Clock className="h-3 w-3" />
                                    {getRelativeTime(highlight.createdAt)}
                                  </div>
                                </div>
                                <p className="text-sm text-gray-700 line-clamp-3 group-hover:text-gray-900 transition-colors">
                                  "{highlight.highlightedText.substring(0, 120)}
                                  {highlight.highlightedText.length > 120 ? "..." : ""}"
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  deleteHighlight(highlight.uuid)
                                }}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 hover:bg-red-50 p-1 h-auto"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
