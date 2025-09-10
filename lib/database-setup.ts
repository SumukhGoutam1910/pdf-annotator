import { connectDB } from "./mongodb"
import User from "@/models/User"
import PDF from "@/models/PDF"
import Highlight from "@/models/Highlight"

/**
 * Initialize database collections and indexes
 * This function ensures all required collections exist with proper indexes
 */
export async function initializeDatabase() {
  try {
    await connectDB()

    // Ensure indexes are created for all models
    await User.init()
    await PDF.init()
    await Highlight.init()

    console.log("Database initialized successfully")
    return { success: true }
  } catch (error) {
    console.error("Database initialization failed:", error)
    return { success: false, error }
  }
}

/**
 * Check database connection and collection status
 */
export async function checkDatabaseHealth() {
  try {
    await connectDB()

    const userCount = await User.countDocuments()
    const pdfCount = await PDF.countDocuments()
    const highlightCount = await Highlight.countDocuments()

    return {
      connected: true,
      collections: {
        users: userCount,
        pdfs: pdfCount,
        highlights: highlightCount,
      },
    }
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}
