"use client"

import Lottie from "lottie-react"
import { useEffect, useState } from "react"
import { FileText } from "lucide-react"

export default function PDFAnimation() {
  const [animationData, setAnimationData] = useState(null)

  useEffect(() => {
    // Load the animation data
    fetch("/pdf-editor-animation.json")
      .then(response => response.json())
      .then(data => setAnimationData(data))
      .catch(error => console.log("Animation loading failed:", error))
  }, [])

  if (!animationData) {
    return (
      <div className="w-full max-w-md mx-auto h-80 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-2xl flex items-center justify-center">
        <div className="text-blue-600">
          <FileText className="h-24 w-24 mx-auto" />
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full max-w-md mx-auto">
      <Lottie
        animationData={animationData}
        loop={true}
        autoplay={true}
        className="w-full h-auto rounded-3xl overflow-hidden"
        style={{ maxHeight: "400px" }}
      />
    </div>
  )
}
