import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import PDF from "@/models/PDF"

export async function PATCH(request: NextRequest, context: { params: Promise<{ uuid: string }> }) {
  const params = await context.params;
  
  try {
    // Verify authentication
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ message: "No token provided" }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret") as any
    const userId = decoded.userId

    const { newName } = await request.json()

    if (!newName || !newName.trim()) {
      return NextResponse.json({ message: "New name is required" }, { status: 400 })
    }

    await connectDB()

    // Find PDF by UUID and verify ownership
    const pdfDoc = await PDF.findOneAndUpdate(
      { uuid: params.uuid, userId },
      { originalName: newName.trim() },
      { new: true },
    )

    if (!pdfDoc) {
      return NextResponse.json({ message: "PDF not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "PDF renamed successfully",
      pdf: {
        id: pdfDoc._id,
        uuid: pdfDoc.uuid,
        originalName: pdfDoc.originalName,
        fileSize: pdfDoc.fileSize,
        uploadedAt: pdfDoc.createdAt,
        lastModified: pdfDoc.updatedAt,
      },
    })
  } catch (error) {
    console.error("PDF rename error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
