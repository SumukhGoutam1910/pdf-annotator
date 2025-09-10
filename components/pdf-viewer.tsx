"use client";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";


import { useState, useEffect, useRef, useCallback } from "react"
import { Document, Page, pdfjs } from "react-pdf"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Home, Highlighter, Trash2 } from "lucide-react"
import Link from "next/link"
import { v4 as uuidv4 } from "uuid"

// Set up PDF.js worker with better error handling
if (typeof window !== 'undefined' && !pdfjs.GlobalWorkerOptions.workerSrc) {
  // Try local worker first, fallback to CDN
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js"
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

export function PDFViewer({ pdfUuid }: PDFViewerProps) {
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

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages)
  }

  const onDocumentLoadError = (error: Error) => {
    console.error("PDF load error:", error)
    setError("Failed to load PDF document. Please try refreshing the page.")
    setLoading(false)
  }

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

  const goToPrevPage = () => {
    setPageNumber((prev) => Math.max(1, prev - 1))
  }

  const goToNextPage = () => {
    setPageNumber((prev) => Math.min(numPages, prev + 1))
  }

  const zoomIn = () => {
    setScale((prev) => Math.min(3, prev + 0.2))
  }

  const zoomOut = () => {
    setScale((prev) => Math.max(0.5, prev - 0.2))
  }

  const currentPageHighlights = highlights.filter((h) => h.pageNumber === pageNumber)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard">
                <Home className="h-4 w-4 mr-2" />
                Dashboard
              </Link>
            </Button>
            <div className="text-sm text-gray-600 dark:text-gray-300">PDF Viewer</div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={zoomOut}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[60px] text-center">{Math.round(scale * 100)}%</span>
            <Button variant="outline" size="sm" onClick={zoomIn}>
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* PDF Viewer */}
        <div className="flex-1 overflow-auto bg-gray-100 dark:bg-gray-800">
          <div className="p-4">
            {/* Page Navigation */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <Button variant="outline" size="sm" onClick={goToPrevPage} disabled={pageNumber <= 1}>
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <span className="text-sm font-medium">
                Page {pageNumber} of {numPages}
              </span>

              <Button variant="outline" size="sm" onClick={goToNextPage} disabled={pageNumber >= numPages}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* PDF Document */}
            <div className="flex justify-center">
              <div ref={pageRef} className="relative bg-white shadow-lg" onMouseUp={handleTextSelection}>
                <Document
                  file={pdfUrl}
                  onLoadSuccess={onDocumentLoadSuccess}
                  onLoadError={onDocumentLoadError}
                  loading={
                    <div className="flex items-center justify-center p-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  }
                >
                  <Page pageNumber={pageNumber} scale={scale} renderTextLayer={true} renderAnnotationLayer={false} />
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
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 overflow-auto">
          <div className="p-4">
            {/* Highlighting Controls */}
            {isHighlighting && (
              <Card className="mb-4 border-2 border-blue-200 bg-blue-50/60 dark:bg-gray-900/60 shadow-lg animate-fade-in">
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Highlighter className="h-4 w-4 text-blue-500" />
                    <span className="font-semibold text-base text-blue-900 dark:text-blue-200">Create Highlight</span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-200 bg-white/70 rounded px-2 py-1 border border-blue-100 max-h-16 overflow-y-auto">
                    "{selectedText.substring(0, 100)}{selectedText.length > 100 ? "..." : ""}"
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Button size="sm" style={{ backgroundColor: '#ffff00', color: '#333', border: '1px solid #e5e500' }} className="rounded-full font-bold shadow hover:scale-105 transition-transform" onClick={() => createHighlight('#ffff00')}>
                      Yellow
                    </Button>
                    <Button size="sm" style={{ backgroundColor: '#90EE90', color: '#155724', border: '1px solid #90EE90' }} className="rounded-full font-bold shadow hover:scale-105 transition-transform" onClick={() => createHighlight('#90EE90')}>
                      Green
                    </Button>
                    <Button size="sm" style={{ backgroundColor: '#FFB6C1', color: '#721c24', border: '1px solid #FFB6C1' }} className="rounded-full font-bold shadow hover:scale-105 transition-transform" onClick={() => createHighlight('#FFB6C1')}>
                      Pink
                    </Button>
                    <Button variant="outline" size="sm" className="rounded-full font-bold shadow hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={cancelHighlight}>
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Highlights List */}
            <div>
              <h3 className="font-medium text-sm mb-3 flex items-center gap-2">
                <Highlighter className="h-4 w-4" />
                Highlights ({highlights.length})
              </h3>

              {highlights.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No highlights yet. Select text to create your first highlight.
                </p>
              ) : (
                <div className="space-y-2">
                  {highlights.map((highlight) => (
                    <Card key={highlight.uuid} className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs">
                              Page {highlight.pageNumber}
                            </Badge>
                            <div className="w-3 h-3 rounded" style={{ backgroundColor: highlight.color }} />
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            "{highlight.highlightedText.substring(0, 100)}
                            {highlight.highlightedText.length > 100 ? "..." : ""}"
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteHighlight(highlight.uuid)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
