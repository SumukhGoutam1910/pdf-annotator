-- MongoDB Database Initialization Script
-- This file documents the MongoDB collections and indexes for the PDF Annotator application
-- Run these commands in MongoDB shell or MongoDB Compass

-- Create database
use pdf-annotator;

-- Users Collection
-- Stores user authentication information
db.createCollection("users");
db.users.createIndex({ "email": 1 }, { unique: true });

-- Sample user document structure:
-- {
--   "_id": ObjectId,
--   "email": "user@example.com",
--   "password": "hashed_password_with_bcrypt",
--   "createdAt": ISODate,
--   "updatedAt": ISODate
-- }

-- PDFs Collection  
-- Stores PDF file metadata and references
db.createCollection("pdfs");
db.pdfs.createIndex({ "uuid": 1 }, { unique: true });
db.pdfs.createIndex({ "userId": 1 });
db.pdfs.createIndex({ "userId": 1, "uuid": 1 });

-- Sample PDF document structure:
-- {
--   "_id": ObjectId,
--   "uuid": "550e8400-e29b-41d4-a716-446655440000",
--   "originalName": "document.pdf",
--   "fileName": "550e8400-e29b-41d4-a716-446655440000.pdf",
--   "filePath": "/path/to/uploads/550e8400-e29b-41d4-a716-446655440000.pdf",
--   "fileSize": 1024000,
--   "userId": ObjectId("user_id"),
--   "createdAt": ISODate,
--   "updatedAt": ISODate
-- }

-- Highlights Collection
-- Stores text highlights and annotations for PDFs
db.createCollection("highlights");
db.highlights.createIndex({ "uuid": 1 }, { unique: true });
db.highlights.createIndex({ "pdfUuid": 1, "userId": 1 });
db.highlights.createIndex({ "userId": 1 });

-- Sample highlight document structure:
-- {
--   "_id": ObjectId,
--   "uuid": "550e8400-e29b-41d4-a716-446655440001",
--   "pdfUuid": "550e8400-e29b-41d4-a716-446655440000",
--   "userId": ObjectId("user_id"),
--   "pageNumber": 1,
--   "highlightedText": "Selected text content",
--   "position": {
--     "x": 0.25,
--     "y": 0.30,
--     "width": 0.40,
--     "height": 0.05
--   },
--   "boundingBox": {
--     "left": 100,
--     "top": 150,
--     "right": 300,
--     "bottom": 175
--   },
--   "color": "#ffff00",
--   "note": "Optional annotation note",
--   "createdAt": ISODate,
--   "updatedAt": ISODate
-- }

-- Create compound indexes for better query performance
db.highlights.createIndex({ "pdfUuid": 1, "pageNumber": 1 });
db.pdfs.createIndex({ "userId": 1, "createdAt": -1 });
