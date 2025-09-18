"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Upload, FileText, X } from "lucide-react"

interface PDFUploadProps {
  onUploadSuccess?: (pdfData: any) => void
}

export function PDFUpload({ onUploadSuccess }: PDFUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState("")
  const [dragActive, setDragActive] = useState(false)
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
    } else {
      setError("Please select a valid PDF file")
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile)
      setError("")
    } else {
      setError("Please select a valid PDF file")
    }
  }

  const handleUpload = async () => {
    if (!file) {
      console.warn("No file selected for upload.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError("");

    try {
      console.log("Preparing upload for file:", file);
      const formData = new FormData();
      formData.append("file", file);

      const token = localStorage.getItem("token");
      console.log("Using token:", token);
      console.log("Sending POST request to /api/pdf/upload");
      const response = await fetch("/api/pdf/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      console.log("Received response:", response);
      let data = {};
      try {
        data = await response.json();
        console.log("Response JSON:", data);
      } catch (jsonErr) {
        console.error("Failed to parse response JSON:", jsonErr);
      }

      if (response.ok) {
        setUploadProgress(100);
        const result = data as { pdf?: { uuid?: string }; message?: string };
        if (onUploadSuccess) {
          if (result.pdf) {
            onUploadSuccess(result.pdf);
          } else {
            console.warn("Upload response missing 'pdf' field:", result);
            onUploadSuccess(undefined);
          }
        } else {
          if (result.pdf && result.pdf.uuid) {
            router.push(`/viewer/${result.pdf.uuid}`);
          } else {
            console.warn("Upload response missing 'pdf' or 'uuid':", result);
          }
        }
      } else {
        const result = data as { message?: string };
        const errorMsg = typeof result.message === "string" ? result.message : "Upload failed";
        setError(errorMsg);
        console.error("Upload failed:", errorMsg, result);
      }
    } catch (err) {
      setError("Network error. Please try again.")
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const removeFile = () => {
    setFile(null)
    setError("")
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload PDF
        </CardTitle>
        <CardDescription>
          Upload a PDF file to start annotating. Files are stored securely and only accessible to you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!file ? (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive ? "border-blue-500 bg-blue-50 dark:bg-blue-950" : "border-gray-300 dark:border-gray-600"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
              Drop your PDF here, or click to browse
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Supports PDF files up to 50MB</p>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileSelect}
              className="hidden"
              id="pdf-upload"
            />
            <Button asChild variant="outline">
              <label htmlFor="pdf-upload" className="cursor-pointer">
                Browse Files
              </label>
            </Button>
          </div>
        ) : (
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-red-600" />
                <div>
                  <p className="font-medium text-sm">{file.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={removeFile} disabled={uploading}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {uploading && (
              <div className="mt-4">
                <Progress value={uploadProgress} className="w-full" />
                <p className="text-sm text-gray-500 mt-2">Uploading...</p>
              </div>
            )}
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {file && !uploading && (
          <Button onClick={handleUpload} className="w-full">
            Upload PDF
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
