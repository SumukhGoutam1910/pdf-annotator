import { type NextRequest, NextResponse } from "next/server"
import { checkDatabaseHealth } from "@/lib/database-setup"

export async function GET(request: NextRequest) {
  try {
    const health = await checkDatabaseHealth()

    return NextResponse.json({
      status: health.connected ? "healthy" : "error",
      ...health,
    })
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        connected: false,
        error: "Failed to check database status",
      },
      { status: 500 },
    )
  }
}
