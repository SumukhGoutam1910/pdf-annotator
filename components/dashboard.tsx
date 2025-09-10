"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  FileText,
  Upload,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  LogOut,
  User,
  Calendar,
  HardDrive,
  Search,
  Bell,
  Settings,
  TrendingUp,
  Clock,
  Folder,
  Download,
  Star,
} from "lucide-react"

interface PDFFile {
  id: string
  uuid: string
  originalName: string
  fileSize: number
  uploadedAt: string
  lastModified: string
}

export function Dashboard() {
  const [pdfs, setPdfs] = useState<PDFFile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [renameDialog, setRenameDialog] = useState<{ open: boolean; pdf: PDFFile | null }>({
    open: false,
    pdf: null,
  })
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; pdf: PDFFile | null }>({
    open: false,
    pdf: null,
  })
  const [newName, setNewName] = useState("")
  const [userEmail, setUserEmail] = useState("")
  const [loadingPdf, setLoadingPdf] = useState<string | null>(null)
  const [renamingPdf, setRenamingPdf] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    loadPDFs()
    loadUserInfo()
  }, [])

  const loadPDFs = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/pdf/list", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setPdfs(data.pdfs)
      } else {
        setError("Failed to load PDFs")
      }
    } catch (err) {
      setError("Network error")
    } finally {
      setLoading(false)
    }
  }

  const loadUserInfo = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/auth/verify", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setUserEmail(data.user.email)
      }
    } catch (err) {
      console.error("Failed to load user info:", err)
    }
  }

  const handleRename = async () => {
    if (!renameDialog.pdf || !newName.trim()) return

    setRenamingPdf(renameDialog.pdf.uuid)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/pdf/${renameDialog.pdf.uuid}/rename`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newName: newName.trim() }),
      })

      if (response.ok) {
        setPdfs((prev) =>
          prev.map((pdf) => (pdf.uuid === renameDialog.pdf!.uuid ? { ...pdf, originalName: newName.trim() } : pdf)),
        )
        setRenameDialog({ open: false, pdf: null })
        setNewName("")
      } else {
        setError("Failed to rename PDF")
      }
    } catch (err) {
      setError("Network error")
    } finally {
      setRenamingPdf(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteDialog.pdf) return

    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`/api/pdf/${deleteDialog.pdf.uuid}/delete`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        setPdfs((prev) => prev.filter((pdf) => pdf.uuid !== deleteDialog.pdf!.uuid))
        setDeleteDialog({ open: false, pdf: null })
      } else {
        setError("Failed to delete PDF")
      }
    } catch (err) {
      setError("Network error")
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    router.push("/")
  }

  const handleOpenPdf = (uuid: string) => {
    setLoadingPdf(uuid)
    router.push(`/viewer/${uuid}`)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getRelativeTime = (dateString: string) => {
    const now = new Date()
    const date = new Date(dateString)
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return "Just now"
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`
    return formatDate(dateString).split(",")[0]
  }

  const filteredPdfs = pdfs.filter((pdf) => pdf.originalName.toLowerCase().includes(searchTerm.toLowerCase()))

  const totalSize = pdfs.reduce((sum, pdf) => sum + pdf.fileSize, 0)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200"></div>
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0 left-0"></div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">Loading your library...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Enhanced Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-xl">
                  <FileText className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    PDF Annotator
                  </h1>
                  <p className="text-sm text-gray-600 font-medium">My Library</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" className="hidden sm:flex">
                <Bell className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="hidden sm:flex">
                <Settings className="h-4 w-4" />
              </Button>
              <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                <User className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">{userEmail}</span>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout} className="hover:bg-red-50 hover:border-red-200 hover:text-red-700">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Enhanced Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-100">Total PDFs</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <FileText className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{pdfs.length}</div>
              <p className="text-blue-100 text-sm mt-1">
                {pdfs.length === 1 ? "document" : "documents"} in your library
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-indigo-100">Storage Used</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <HardDrive className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{formatFileSize(totalSize)}</div>
              <p className="text-indigo-100 text-sm mt-1">
                Unlimited storage in beta
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-emerald-100">Last Upload</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <Clock className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {pdfs.length > 0 ? getRelativeTime(pdfs[0].uploadedAt) : "None"}
              </div>
              <p className="text-emerald-100 text-sm mt-1">
                {pdfs.length > 0 ? "Most recent activity" : "Upload your first PDF"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Actions Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Search your PDFs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 h-12 border-0 bg-white/80 backdrop-blur-sm shadow-lg focus:shadow-xl transition-all duration-200"
              />
            </div>
          </div>
          <Button asChild size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200">
            <Link href="/upload">
              <Upload className="h-5 w-5 mr-2" />
              Upload PDF
            </Link>
          </Button>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6 border-0 shadow-lg">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Enhanced PDF Grid */}
        {filteredPdfs.length === 0 ? (
          <Card className="text-center py-16 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent>
              <div className="bg-gradient-to-br from-gray-100 to-gray-200 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="h-12 w-12 text-gray-400" />
              </div>
              <CardTitle className="mb-4 text-2xl">
                {pdfs.length === 0 ? "Welcome to your PDF library!" : "No PDFs match your search"}
              </CardTitle>
              <CardDescription className="mb-6 text-lg max-w-md mx-auto">
                {pdfs.length === 0
                  ? "Upload your first PDF to start annotating, highlighting, and organizing your documents"
                  : "Try adjusting your search terms to find what you're looking for"}
              </CardDescription>
              {pdfs.length === 0 && (
                <Button asChild size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                  <Link href="/upload">
                    <Upload className="h-5 w-5 mr-2" />
                    Upload Your First PDF
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPdfs.map((pdf, index) => (
              <Card key={pdf.uuid} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:-translate-y-1">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="bg-gradient-to-br from-blue-500 to-indigo-500 p-2 rounded-lg">
                          <FileText className="h-4 w-4 text-white" />
                        </div>
                        <Badge variant="secondary" className="text-xs bg-gray-100">
                          {formatFileSize(pdf.fileSize)}
                        </Badge>
                      </div>
                      <CardTitle
                        className="text-lg leading-tight group-hover:text-blue-600 transition-colors duration-200"
                        title={pdf.originalName}
                        style={{ 
                          wordBreak: 'break-word',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}
                      >
                        {pdf.originalName}
                      </CardTitle>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="border-0 shadow-xl">
                        <DropdownMenuItem 
                          onClick={() => handleOpenPdf(pdf.uuid)}
                          disabled={loadingPdf === pdf.uuid}
                        >
                          {loadingPdf === pdf.uuid ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-2" />
                          ) : (
                            <Eye className="h-4 w-4 mr-2" />
                          )}
                          View & Annotate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setRenameDialog({ open: true, pdf })
                            setNewName(pdf.originalName)
                          }}
                          disabled={loadingPdf === pdf.uuid || renamingPdf === pdf.uuid}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => setDeleteDialog({ open: true, pdf })} 
                          className="text-red-600 focus:text-red-600"
                          disabled={loadingPdf === pdf.uuid || renamingPdf === pdf.uuid}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      <span>Uploaded {getRelativeTime(pdf.uploadedAt)}</span>
                    </div>
                    {pdf.lastModified !== pdf.uploadedAt && (
                      <div className="flex items-center gap-2">
                        <Edit className="h-3 w-3 text-gray-400" />
                        <span>Modified {getRelativeTime(pdf.lastModified)}</span>
                      </div>
                    )}
                  </div>
                  <Button 
                    onClick={() => handleOpenPdf(pdf.uuid)}
                    disabled={loadingPdf === pdf.uuid}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 group-hover:shadow-lg transition-all duration-200"
                  >
                    {loadingPdf === pdf.uuid ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                        Opening...
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4 mr-2" />
                        Open PDF
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Enhanced Rename Dialog */}
      <Dialog open={renameDialog.open} onOpenChange={(open) => setRenameDialog({ open, pdf: null })}>
        <DialogContent className="border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Rename PDF</DialogTitle>
            <DialogDescription className="text-gray-600">
              Enter a new name for "{renameDialog.pdf?.originalName}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="newName" className="text-sm font-medium text-gray-700">New Name</Label>
              <Input
                id="newName"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter new name"
                className="mt-2 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => setRenameDialog({ open: false, pdf: null })}
              disabled={renamingPdf !== null}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleRename} 
              disabled={!newName.trim() || renamingPdf !== null}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {renamingPdf ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                  Renaming...
                </>
              ) : (
                "Rename PDF"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enhanced Delete Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, pdf: null })}>
        <DialogContent className="border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl text-red-600">Delete PDF</DialogTitle>
            <DialogDescription className="text-gray-600">
              Are you sure you want to delete "{deleteDialog.pdf?.originalName}"? This action cannot be undone and will
              also delete all associated highlights and annotations.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, pdf: null })}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Forever
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
