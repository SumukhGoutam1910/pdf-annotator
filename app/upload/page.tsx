import { AuthGuard } from "@/components/auth-guard"
import { PDFUploadEnhanced } from "@/components/pdf-upload-enhanced"

export default function UploadPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-12">
        <div className="container mx-auto px-4">
          <PDFUploadEnhanced />
        </div>
      </div>
    </AuthGuard>
  )
}
