import { type NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import PDF from "@/models/PDF"

export async function GET(request: NextRequest, context: { params: Promise<{ uuid: string }> }) {
  const params = await context.params;
  const { uuid } = params;
  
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
  const pdfDoc = await PDF.findOne({ uuid: uuid, userId })
    if (!pdfDoc) {
      return NextResponse.json({ message: "PDF not found" }, { status: 404 })
    }

    // Redirect to Cloudinary URL
    return NextResponse.redirect(pdfDoc.fileUrl)
  } catch (error) {
    console.error("PDF retrieval error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
