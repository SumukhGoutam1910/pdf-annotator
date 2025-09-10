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

    // Read and return the PDF file
    const fileBuffer = await readFile(pdfDoc.filePath)
    // Convert Buffer to Uint8Array for NextResponse
    const uint8Array = new Uint8Array(fileBuffer)

    return new NextResponse(uint8Array, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${pdfDoc.originalName}"`,
      },
    })
  } catch (error) {
    console.error("PDF retrieval error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
