import { type NextRequest, NextResponse } from "next/server"
import { uploadPDFToCloudinary } from "@/lib/cloudinary"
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
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    // Upload to Cloudinary
    const cloudinaryResult = await uploadPDFToCloudinary(buffer, fileName) as { secure_url?: string, url?: string }
    if (!cloudinaryResult || !cloudinaryResult.secure_url) {
      return NextResponse.json({ message: "Cloudinary upload failed" }, { status: 500 })
    }

    await connectDB()

    // Safely get the Cloudinary file URL
    const fileUrl = (cloudinaryResult as any)?.secure_url || (cloudinaryResult as any)?.url
    if (!fileUrl) {
      return NextResponse.json({ message: "Cloudinary upload failed: no file URL returned" }, { status: 500 })
    }

    // Save PDF metadata to database
    const pdfDoc = await PDF.create({
      uuid: pdfId,
      originalName: file.name,
      fileName: fileName,
      fileUrl,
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
