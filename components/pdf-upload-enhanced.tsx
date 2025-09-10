"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Upload, 
  FileText, 
  X, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight, 
  Sparkles, 
  Shield, 
  Zap, 
  Clock,
  Eye
} from "lucide-react"

interface PDFUploadProps {
  onUploadSuccess?: (pdfData: any) => void
}

export function PDFUploadEnhanced({ onUploadSuccess }: PDFUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState("")
  const [dragActive, setDragActive] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [uploadedPdf, setUploadedPdf] = useState<any>(null)
  const router = useRouter()

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.type === "application/pdf") {
      setFile(droppedFile)
      setError("")
      setUploadSuccess(false)
    } else {
      setError("Please select a valid PDF file")
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile)
      setError("")
      setUploadSuccess(false)
    } else {
      setError("Please select a valid PDF file")
    }
  }

  const simulateProgress = () => {
    setUploadProgress(0)
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + Math.random() * 15
      })
    }, 200)
    return interval
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    setError("")
    setUploadSuccess(false)

    const progressInterval = simulateProgress()

    try {
      const formData = new FormData()
      formData.append("file", file)

      const token = localStorage.getItem("token")
      const response = await fetch("/api/pdf/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        clearInterval(progressInterval)
        setUploadProgress(100)
        setUploadSuccess(true)
        setUploadedPdf(data.pdf)
        
        if (onUploadSuccess) {
          onUploadSuccess(data.pdf)
        } else {
          // Auto-redirect after a short delay to show success
          setTimeout(() => {
            router.push(`/viewer/${data.pdf.uuid}`)
          }, 1500)
        }
      } else {
        clearInterval(progressInterval)
        setError(data.message || "Upload failed")
      }
    } catch (err) {
      clearInterval(progressInterval)
      setError("Network error. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  const removeFile = () => {
    setFile(null)
    setError("")
    setUploadSuccess(false)
    setUploadProgress(0)
  }

  const openViewer = () => {
    if (uploadedPdf) {
      router.push(`/viewer/${uploadedPdf.uuid}`)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const getFileIcon = () => {
    if (uploadSuccess) return <CheckCircle className="h-8 w-8 text-green-600" />
    if (uploading) return <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
    return <FileText className="h-8 w-8 text-red-600" />
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-xl">
            <Upload className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Upload PDF
          </h1>
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Upload your PDF file to start highlighting and annotating
        </p>
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardContent className="p-6 text-center">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-500 p-3 rounded-xl w-fit mx-auto mb-4">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Secure Storage</h3>
            <p className="text-sm text-gray-600">Files are encrypted and only accessible to you</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6 text-center">
            <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-3 rounded-xl w-fit mx-auto mb-4">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Fast Processing</h3>
            <p className="text-sm text-gray-600">Quick upload and instant PDF viewing</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
          <CardContent className="p-6 text-center">
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-3 rounded-xl w-fit mx-auto mb-4">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Smart Annotations</h3>
            <p className="text-sm text-gray-600">Highlight, annotate, and organize your content</p>
          </CardContent>
        </Card>
      </div>

      {/* Upload Section */}
      <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center pb-4">
          <CardTitle className="flex items-center justify-center gap-2 text-xl">
            <Upload className="h-5 w-5" />
            Upload PDF
          </CardTitle>
          <CardDescription className="text-base">
            Upload a PDF file to start annotating. Files are stored securely and only accessible to you.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!file ? (
            <div
              className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${
                dragActive 
                  ? "border-blue-500 bg-blue-50 scale-105 shadow-lg" 
                  : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="bg-gradient-to-br from-gray-100 to-gray-200 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="h-10 w-10 text-gray-500" />
              </div>
              <p className="text-xl font-semibold text-gray-700 mb-2">
                Drop your PDF here, or click to browse
              </p>
              <p className="text-gray-500 mb-6">
                Supports PDF files up to 50MB
              </p>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileSelect}
                className="hidden"
                id="pdf-upload"
              />
              <Button asChild size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200">
                <label htmlFor="pdf-upload" className="cursor-pointer">
                  <Upload className="h-5 w-5 mr-2" />
                  Browse Files
                </label>
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* File Display */}
              <Card className="border-0 shadow-lg bg-gradient-to-r from-gray-50 to-blue-50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getFileIcon()}
                      <div>
                        <p className="font-semibold text-gray-900">{file.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {formatFileSize(file.size)}
                          </Badge>
                          {uploadSuccess && (
                            <Badge className="bg-green-100 text-green-800 border-green-200">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Upload Complete
                            </Badge>
                          )}
                          {uploading && (
                            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                              <Clock className="h-3 w-3 mr-1" />
                              Processing...
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    {!uploading && !uploadSuccess && (
                      <Button variant="ghost" size="sm" onClick={removeFile}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  {uploading && (
                    <div className="mt-6 space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Uploading PDF...</span>
                        <span className="font-medium text-blue-600">{Math.round(uploadProgress)}%</span>
                      </div>
                      <Progress value={uploadProgress} className="h-2" />
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <div className="animate-pulse flex space-x-1">
                          <div className="w-1 h-1 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <div className="w-1 h-1 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <div className="w-1 h-1 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                        <span>Preparing your document for annotation</span>
                      </div>
                    </div>
                  )}

                  {uploadSuccess && (
                    <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-3 mb-3">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <span className="font-medium text-green-800">Upload Successful!</span>
                      </div>
                      <p className="text-sm text-green-700 mb-4">
                        Your PDF has been uploaded and is ready for annotation. Redirecting to viewer...
                      </p>
                      <Button 
                        onClick={openViewer}
                        className="bg-green-600 hover:bg-green-700 text-white"
                        size="sm"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Open PDF Viewer
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {error && (
            <Alert variant="destructive" className="border-0 shadow-lg">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {file && !uploading && !uploadSuccess && (
            <Button 
              onClick={handleUpload} 
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
              size="lg"
            >
              <Upload className="h-5 w-5 mr-2" />
              Upload PDF
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Info Section */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                Security & Privacy
              </h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  End-to-end encryption
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Private file storage
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  No file sharing without permission
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-600" />
                Features
              </h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Highlight text in multiple colors
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Download with embedded annotations
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Search through highlights
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
