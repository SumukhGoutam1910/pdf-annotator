"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Play, X } from "lucide-react"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"

interface VideoModalProps {
  children: React.ReactNode
}

export default function VideoModal({ children }: VideoModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isVideoLoaded, setIsVideoLoaded] = useState(false)

  const handleVideoLoad = () => {
    setIsVideoLoaded(true)
  }

  const handleClose = () => {
    setIsOpen(false)
    // Reset video loaded state when closing
    setTimeout(() => setIsVideoLoaded(false), 300)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl w-full p-0 bg-black/95 border-0">
        <VisuallyHidden>
          <DialogTitle>PDF Annotator Demo Video</DialogTitle>
        </VisuallyHidden>
        <div className="relative">
          {/* Close button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10 text-white hover:bg-white/20 rounded-full"
            onClick={handleClose}
          >
            <X className="h-6 w-6" />
          </Button>

          {/* Video container */}
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
            {!isVideoLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                <div className="flex flex-col items-center space-y-4 text-white">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent"></div>
                  <p className="text-sm">Loading demo...</p>
                </div>
              </div>
            )}
            
            <video
              key={isOpen ? "video-playing" : "video-stopped"}
              className="w-full h-full object-contain"
              controls
              controlsList="nodownload"
              autoPlay
              preload="metadata"
              onLoadedData={handleVideoLoad}
              onError={() => setIsVideoLoaded(true)}
              style={{
                outline: 'none'
              }}
            >
              <source src="/Recording 2025-09-10 133151.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Video title overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 pointer-events-none">
            <h3 className="text-white text-xl font-semibold mb-2">
              PDF Annotator Demo
            </h3>
            <p className="text-gray-300 text-sm">
              See how easy it is to upload, annotate, and manage your PDF documents
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
