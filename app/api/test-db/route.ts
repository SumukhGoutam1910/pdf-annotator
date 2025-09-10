import { NextResponse } from "next/server"
import { connectDB } from "@/lib/mongodb"
import mongoose from "mongoose"

export async function GET() {
  try {
    await connectDB()

    const dbState = mongoose.connection.readyState
    const states = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    }

    return NextResponse.json({
      success: true,
      message: "Database connection successful",
      status: states[dbState as keyof typeof states],
      database: mongoose.connection.name,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
    })
  } catch (error) {
    console.error("Database connection error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
