import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import PDF from "@/models/PDF"

export async function GET(request: NextRequest) {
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

    // Get all PDFs for the user
    const pdfs = await PDF.find({ userId })
      .select("uuid originalName fileSize createdAt updatedAt")
      .sort({ createdAt: -1 })

    return NextResponse.json({
      pdfs: pdfs.map((pdf) => ({
        id: pdf._id,
        uuid: pdf.uuid,
        originalName: pdf.originalName,
        fileSize: pdf.fileSize,
        uploadedAt: pdf.createdAt,
        lastModified: pdf.updatedAt,
      })),
    })
  } catch (error) {
    console.error("PDF list error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
