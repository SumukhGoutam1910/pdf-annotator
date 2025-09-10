import { type NextRequest, NextResponse } from "next/server"
import { unlink } from "fs/promises"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import PDF from "@/models/PDF"
import Highlight from "@/models/Highlight"

export async function DELETE(request: NextRequest, { params }: { params: { uuid: string } }) {
  try {
    // Verify authentication
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ message: "No token provided" }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret") as any
    const userId = decoded.userId

    await connectDB()

    // Find PDF by UUID and verify ownership
    const pdfDoc = await PDF.findOne({ uuid: params.uuid, userId })
    if (!pdfDoc) {
      return NextResponse.json({ message: "PDF not found" }, { status: 404 })
    }

    // Delete associated highlights
    await Highlight.deleteMany({ pdfUuid: params.uuid, userId })

    // Delete the physical file
    try {
      await unlink(pdfDoc.filePath)
    } catch (fileError) {
      console.error("Error deleting file:", fileError)
      // Continue with database deletion even if file deletion fails
    }

    // Delete PDF record from database
    await PDF.deleteOne({ _id: pdfDoc._id })

    return NextResponse.json({
      message: "PDF deleted successfully",
    })
  } catch (error) {
    console.error("PDF deletion error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
