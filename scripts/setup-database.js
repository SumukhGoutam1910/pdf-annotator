// Database setup script for MongoDB
// Run with: node scripts/setup-database.js

const { MongoClient } = require("mongodb")

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/pdf-annotator"

async function setupDatabase() {
  const client = new MongoClient(MONGODB_URI)

  try {
    await client.connect()
    console.log("Connected to MongoDB")

    const db = client.db()

    // Create collections
    const collections = ["users", "pdfs", "highlights"]

    for (const collectionName of collections) {
      try {
        await db.createCollection(collectionName)
        console.log(`Created collection: ${collectionName}`)
      } catch (error) {
        if (error.code === 48) {
          console.log(`Collection ${collectionName} already exists`)
        } else {
          throw error
        }
      }
    }

    // Create indexes
    console.log("Creating indexes...")

    // Users indexes
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
    console.log("Created users.email index")

    // PDFs indexes
    await db.collection("pdfs").createIndex({ uuid: 1 }, { unique: true })
    await db.collection("pdfs").createIndex({ userId: 1 })
    await db.collection("pdfs").createIndex({ userId: 1, uuid: 1 })
    await db.collection("pdfs").createIndex({ userId: 1, createdAt: -1 })
    console.log("Created PDFs indexes")

    // Highlights indexes
    await db.collection("highlights").createIndex({ uuid: 1 }, { unique: true })
    await db.collection("highlights").createIndex({ pdfUuid: 1, userId: 1 })
    await db.collection("highlights").createIndex({ userId: 1 })
    await db.collection("highlights").createIndex({ pdfUuid: 1, pageNumber: 1 })
    console.log("Created highlights indexes")

    console.log("Database setup completed successfully!")
  } catch (error) {
    console.error("Database setup failed:", error)
    process.exit(1)
  } finally {
    await client.close()
  }
}

setupDatabase()
