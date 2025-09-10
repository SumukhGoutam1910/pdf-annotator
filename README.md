# PDF Annotator - Full Stack Application

A comprehensive full-stack React application that allows users to upload PDF files, highlight text within documents, and persist these highlights for later viewing. Built with Next.js, MongoDB, and JWT authentication.

## Features

### Core Functionality
- **User Authentication**: Secure registration and login using email/password with JWT tokens
- **PDF Upload & Storage**: Upload PDFs with UUID-based identification and local file system storage
- **PDF Viewer**: In-browser PDF viewing with pagination and zoom support using react-pdf
- **Text Highlighting**: Select and highlight text across any page with multiple color options
- **Highlight Persistence**: Save highlights with precise positioning data and metadata
- **User Dashboard**: Manage uploaded PDFs with search, rename, and delete functionality

### Technical Features
- **Secure File Storage**: PDFs stored locally on server with UUID-based naming
- **Database Integration**: MongoDB for user data, PDF metadata, and highlight storage
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Real-time Updates**: Instant highlight creation and management
- **User Isolation**: Each user can only access their own PDFs and highlights

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: Next.js API Routes, Node.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **PDF Handling**: react-pdf, pdfjs-dist
- **UI Components**: shadcn/ui, Radix UI, Tailwind CSS
- **File Upload**: Native FormData with multer-like handling
- **Styling**: Tailwind CSS v4

## Architecture Overview

\`\`\`
├── Frontend (Next.js React App)
│   ├── Authentication Pages (/auth/login, /auth/register)
│   ├── Dashboard (/dashboard) - PDF library management
│   ├── Upload Page (/upload) - PDF file upload
│   ├── Viewer (/viewer/[uuid]) - PDF viewing and highlighting
│   └── Components (reusable UI components)
│
├── Backend (Next.js API Routes)
│   ├── Authentication APIs (/api/auth/*)
│   ├── PDF Management APIs (/api/pdf/*)
│   ├── Highlight APIs (/api/highlights/*)
│   └── Admin APIs (/api/admin/*)
│
├── Database (MongoDB)
│   ├── Users Collection (authentication data)
│   ├── PDFs Collection (file metadata)
│   └── Highlights Collection (annotation data)
│
└── File Storage (Local File System)
    └── /uploads directory (PDF files with UUID names)
\`\`\`

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository
\`\`\`bash
git clone <repository-url>
cd pdf-annotator
\`\`\`

### 2. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 3. Environment Configuration
Create a `.env.local` file in the root directory:

\`\`\`env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/pdf-annotator
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/pdf-annotator

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secure-jwt-secret-key-here

# Optional: Custom upload directory
UPLOAD_DIR=./uploads
\`\`\`

### 4. Database Setup

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service: `mongod`
3. The application will automatically create collections and indexes

#### Option B: MongoDB Atlas
1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get the connection string and update `MONGODB_URI`
4. Whitelist your IP address

### 5. Create Upload Directory
\`\`\`bash
mkdir uploads
\`\`\`

### 6. Run the Application

#### Development Mode
\`\`\`bash
npm run dev
\`\`\`
The application will be available at `http://localhost:3000`

#### Production Mode
\`\`\`bash
npm run build
npm start
\`\`\`

### 7. Verify Setup
1. Visit `http://localhost:3000`
2. Create a new account
3. Upload a PDF file
4. Test highlighting functionality
5. Check database status at `/api/admin/db-status`

## Database Schema

### Users Collection
\`\`\`javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (bcrypt hashed),
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

### PDFs Collection
\`\`\`javascript
{
  _id: ObjectId,
  uuid: String (unique, UUID v4),
  originalName: String,
  fileName: String,
  filePath: String,
  fileSize: Number,
  userId: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

### Highlights Collection
\`\`\`javascript
{
  _id: ObjectId,
  uuid: String (unique, UUID v4),
  pdfUuid: String (ref: PDF.uuid),
  userId: ObjectId (ref: User),
  pageNumber: Number,
  highlightedText: String,
  position: {
    x: Number (0-1, relative position),
    y: Number (0-1, relative position),
    width: Number (0-1, relative width),
    height: Number (0-1, relative height)
  },
  boundingBox: {
    left: Number (absolute pixels),
    top: Number (absolute pixels),
    right: Number (absolute pixels),
    bottom: Number (absolute pixels)
  },
  color: String (hex color, default: "#ffff00"),
  note: String (optional),
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Token verification

### PDF Management
- `POST /api/pdf/upload` - Upload PDF file
- `GET /api/pdf/list` - Get user's PDFs
- `GET /api/pdf/[uuid]` - Download PDF file
- `PATCH /api/pdf/[uuid]/rename` - Rename PDF
- `DELETE /api/pdf/[uuid]/delete` - Delete PDF and highlights

### Highlights
- `POST /api/highlights` - Create highlight
- `GET /api/highlights/[pdfUuid]` - Get PDF highlights
- `DELETE /api/highlights/[uuid]` - Delete highlight

### Admin
- `GET /api/admin/db-status` - Database health check

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **User Isolation**: Users can only access their own data
- **File Validation**: PDF file type validation
- **Path Security**: UUID-based file naming prevents path traversal
- **Authorization**: All API endpoints require valid JWT tokens

## File Storage

PDFs are stored locally in the `/uploads` directory with the following structure:
\`\`\`
uploads/
├── [uuid-1].pdf
├── [uuid-2].pdf
└── [uuid-n].pdf
\`\`\`

Each file is renamed using its UUID to prevent conflicts and enhance security.

## Development Notes

### Key Dependencies
- `react-pdf`: PDF rendering and text layer support
- `pdfjs-dist`: PDF.js library for text extraction
- `mongoose`: MongoDB object modeling
- `jsonwebtoken`: JWT token handling
- `bcryptjs`: Password hashing
- `uuid`: UUID generation
- `multer`: File upload handling (types only)

### Important Considerations
- PDF files are stored on the local file system, not in the database
- Highlights use both relative positioning (0-1 scale) and absolute pixel coordinates
- The application uses Next.js API routes for backend functionality
- All database operations include user ID verification for security
- File uploads are limited to PDF files only

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check MongoDB is running
   - Verify MONGODB_URI in .env.local
   - Check network connectivity for Atlas

2. **PDF Upload Fails**
   - Ensure uploads directory exists and is writable
   - Check file size limits
   - Verify PDF file format

3. **Highlights Not Saving**
   - Check browser console for errors
   - Verify JWT token is valid
   - Ensure database connection is stable

4. **PDF Not Displaying**
   - Check PDF.js worker configuration
   - Verify file exists in uploads directory
   - Check browser PDF support

### Logs and Debugging
- Check browser console for frontend errors
- Check server logs for backend errors
- Use `/api/admin/db-status` to verify database connectivity
- Enable MongoDB logging for database issues

## Future Enhancements

The application is designed to be extensible. Potential improvements include:

- **Search Functionality**: Full-text search across PDFs and annotations
- **Drawing Tools**: Freehand annotations, arrows, and shapes
- **Custom Notes**: Comments and tags for highlights
- **Cloud Storage**: Integration with Google Drive or Dropbox
- **Collaboration**: Share PDFs with other users
- **NLP Integration**: Automatic text summarization and key phrase extraction
- **Offline Support**: IndexedDB and service workers for offline access
- **Export Features**: Export annotations to various formats
- **Advanced Security**: Rate limiting, CSRF protection, input sanitization
- **Performance**: Caching, CDN integration, lazy loading

## License

This project is created for educational and demonstration purposes.
