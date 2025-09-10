import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/mongodb"
import Highlight from "@/models/Highlight"

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ message: "No token provided" }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret") as any
    const userId = decoded.userId

    const highlightData = await request.json()

    await connectDB()

    // Create highlight
    const highlight = await Highlight.create({
      ...highlightData,
      userId,
    })

    return NextResponse.json({
      message: "Highlight created successfully",
      highlight: {
        uuid: highlight.uuid,
        pdfUuid: highlight.pdfUuid,
        pageNumber: highlight.pageNumber,
        highlightedText: highlight.highlightedText,
        position: highlight.position,
        boundingBox: highlight.boundingBox,
        color: highlight.color,
        note: highlight.note,
        createdAt: highlight.createdAt,
      },
    })
  } catch (error) {
    console.error("Highlight creation error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
