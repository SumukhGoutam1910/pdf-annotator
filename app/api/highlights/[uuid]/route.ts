import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import Highlight from "@/models/Highlight"

// GET all highlights for a PDF (by uuid)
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

    // Get all highlights for the PDF (verify ownership)
    const highlights = await Highlight.find({
      pdfUuid: uuid,
      userId,
    }).sort({ createdAt: 1 })

    return NextResponse.json({
      highlights: highlights.map((highlight) => ({
        uuid: highlight.uuid,
        pdfUuid: highlight.pdfUuid,
        pageNumber: highlight.pageNumber,
        highlightedText: highlight.highlightedText,
        position: highlight.position,
        boundingBox: highlight.boundingBox,
        color: highlight.color,
        note: highlight.note,
        createdAt: highlight.createdAt,
      })),
    })
  } catch (error) {
    console.error("Highlights retrieval error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

// DELETE a highlight by uuid
export async function DELETE(request: NextRequest, context: { params: Promise<{ uuid: string }> }) {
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

    // Find and delete highlight (verify ownership)
    const highlight = await Highlight.findOneAndDelete({
      uuid: uuid,
      userId,
    })

    if (!highlight) {
      return NextResponse.json({ message: "Highlight not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Highlight deleted successfully",
    })
  } catch (error) {
    console.error("Highlight deletion error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
