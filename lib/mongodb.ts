import mongoose from "mongoose"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/pdf-annotator"

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable")
}

let cached = (global as any).mongoose

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null }
}

export async function connectDB() {
  console.log("🔗 Attempting to connect to MongoDB...")
  console.log("📍 MongoDB URI:", MONGODB_URI ? "✅ Found" : "❌ Missing")
  
  if (cached.conn) {
    console.log("🚀 Using cached MongoDB connection")
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    }

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log("✅ MongoDB connected successfully!")
      console.log("🏷️  Database name:", mongoose.connection.db?.databaseName || "Unknown")
      return mongoose
    })
  }

  try {
    cached.conn = await cached.promise
    console.log("🎉 MongoDB connection established")
  } catch (e) {
    console.error("❌ MongoDB connection failed:", e)
    cached.promise = null
    throw e
  }

  return cached.conn
}
