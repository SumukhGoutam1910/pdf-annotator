import { type NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
import jwt from "jsonwebtoken"
import { v4 as uuidv4 } from "uuid"
import { connectDB } from "@/lib/mongodb"
import PDF from "@/models/PDF"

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

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 })
    }

    // Validate file type
    if (file.type !== "application/pdf") {
      return NextResponse.json({ message: "Only PDF files are allowed" }, { status: 400 })
    }

    // Generate UUID for the PDF
    const pdfId = uuidv4()
    const fileName = `${pdfId}.pdf`

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), "uploads")
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    // Save file to local storage
    const filePath = path.join(uploadsDir, fileName)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    await connectDB()

    // Save PDF metadata to database
    const pdfDoc = await PDF.create({
      uuid: pdfId,
      originalName: file.name,
      fileName: fileName,
      filePath: filePath,
      fileSize: file.size,
      userId: userId,
    })

    return NextResponse.json({
      message: "PDF uploaded successfully",
      pdf: {
        id: pdfDoc._id,
        uuid: pdfDoc.uuid,
        originalName: pdfDoc.originalName,
        fileSize: pdfDoc.fileSize,
        uploadedAt: pdfDoc.createdAt,
      },
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
