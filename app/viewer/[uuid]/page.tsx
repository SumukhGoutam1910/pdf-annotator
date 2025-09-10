"use client";
import { AuthGuard } from "@/components/auth-guard"
import dynamic from "next/dynamic"
import { use } from "react"

// Dynamically import PDFViewer to avoid SSR issues with pdfjs-dist
const PDFViewerEnhanced = dynamic(() => import("@/components/pdf-viewer-enhanced").then(mod => ({ default: mod.PDFViewerEnhanced })), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200"></div>
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0 left-0"></div>
        </div>
        <p className="mt-4 text-gray-600 font-medium">Loading PDF Viewer...</p>
      </div>
    </div>
  )
})

interface ViewerPageProps {
  params: Promise<{
    uuid: string
  }>
}

export default function ViewerPage({ params }: ViewerPageProps) {
  const { uuid } = use(params)
  
  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <PDFViewerEnhanced pdfUuid={uuid} />
      </div>
    </AuthGuard>
  )
}
