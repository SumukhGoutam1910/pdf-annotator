<div align="center">
  
# 📄✨ PDF Annotator

<img src="https://user-images.githubusercontent.com/24816990/137910125-a986a146-92d2-4ab7-8c69-62ea388249f6.png" width="120" alt="PDF Annotator Logo"/>

### Elevate Your Document Experience

[![Release](https://img.shields.io/badge/release-v1.0-blue?style=for-the-badge)](https://github.com/SumukhGoutam1910/pdf-annotator)
[![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)](LICENSE)
[![Next.js](https://img.shields.io/badge/next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/mongodb-5-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/react-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/typescript-4.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

A powerful, intuitive document annotation platform that transforms the way you interact with PDFs. Upload, highlight, annotate, and collaborate - all in one seamless experience.

[**Live Demo**](#) • [**Quick Start**](#quick-start) • [**Features**](#key-features) • [**API**](#api-endpoints)

<img src="https://github.com/SumukhGoutam1910/pdf-annotator/assets/placeholder-screenshot.png" width="80%" alt="PDF Annotator Demo"/>

</div>

## ✨ Key Features

<table>
  <tr>
    <td width="50%">
      <h3>🔐 Smart Authentication</h3>
      <ul>
        <li>JWT-based secure authentication</li>
        <li>User-specific document libraries</li>
        <li>Email verification workflow</li>
      </ul>
      <img src="https://github.com/SumukhGoutam1910/pdf-annotator/assets/placeholder-auth.png" width="100%" alt="Authentication"/>
    </td>
    <td width="50%">
      <h3>📋 Powerful Document Management</h3>
      <ul>
        <li>Drag-and-drop PDF uploads</li>
        <li>Custom naming and organization</li>
        <li>Thumbnail previews and metadata</li>
      </ul>
      <img src="https://github.com/SumukhGoutam1910/pdf-annotator/assets/placeholder-dashboard.png" width="100%" alt="Dashboard"/>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>🖍️ Precision Highlighting</h3>
      <ul>
        <li>Multi-color text highlighting</li>
        <li>Persistent annotations across sessions</li>
        <li>Position-accurate rendering</li>
      </ul>
      <img src="https://github.com/SumukhGoutam1910/pdf-annotator/assets/placeholder-highlight.png" width="100%" alt="Highlighting"/>
    </td>
    <td width="50%">
      <h3>🚀 Modern Technology Stack</h3>
      <ul>
        <li>Next.js 15 with server components</li>
        <li>React 19 with TypeScript</li>
        <li>MongoDB for scalable storage</li>
        <li>Tailwind CSS for responsive design</li>
      </ul>
      <img src="https://github.com/SumukhGoutam1910/pdf-annotator/assets/placeholder-tech.png" width="100%" alt="Tech Stack"/>
    </td>
  </tr>
</table>

### 🏆 Why Choose PDF Annotator?

- **📱 Responsive Design**: Perfect experience across desktop, tablet, and mobile
- **🔒 Privacy-Focused**: Your documents never leave your control
- **⚡ Performance Optimized**: Lightning-fast rendering even for large PDFs
- **🧩 Component Architecture**: Built with reusability and maintainability in mind
- **🔄 Real-time Updates**: Instant highlight creation and synchronization
- **👥 User Isolation**: Complete data separation between users

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: Next.js API Routes, Node.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **PDF Handling**: react-pdf, pdfjs-dist
- **UI Components**: shadcn/ui, Radix UI, Tailwind CSS
- **File Upload**: Native FormData with multer-like handling
- **Styling**: Tailwind CSS v4

## 🏗️ Architecture Overview

### System Architecture

```mermaid
flowchart LR
  classDef frontend fill:#d4f1f9,stroke:#05a2c2,stroke-width:2px
  classDef backend fill:#e1d4f9,stroke:#7b42f5,stroke-width:2px
  classDef database fill:#f9d4e3,stroke:#f542a7,stroke-width:2px
  classDef storage fill:#f9f1d4,stroke:#f5d742,stroke-width:2px

  subgraph frontend["🖥️ Frontend Layer"]
    direction TB
    A[Authentication Pages] -.-> C[Dashboard]
    C --> D[Upload Page]
    C --> E[Viewer]
    E --> F[Highlight Controls]
  end
  
  subgraph backend["⚙️ Backend Layer"]
    G[Next.js API Routes] --> H[Auth Service]
    G --> I[PDF Service]
    G --> J[Highlight Service]
  end
  
  subgraph database["🗄️ Database Layer"]
    K[(MongoDB Users)] --> L[(MongoDB PDFs)]
    L --> M[(MongoDB Highlights)]
  end
  
  subgraph storage["📂 Storage Layer"]
    N[Local File System]
  end
  
  frontend -- REST API --> backend
  backend -- Queries --> database
  backend -- File Operations --> storage
  
  class A,C,D,E,F frontend
  class G,H,I,J backend
  class K,L,M database
  class N storage
```

### Data Flow: Annotation Process

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser
    participant API as API Routes
    participant DB as MongoDB
    participant FS as File System
    
    rect rgb(230, 240, 255)
        note right of User: Upload Phase
        User->>Browser: Select PDF file
        Browser->>API: POST /api/pdf/upload
        API->>FS: Save PDF with UUID
        API->>DB: Store PDF metadata
        API-->>Browser: Return PDF UUID
        Browser-->>User: Show success, link to viewer
    end
    
    rect rgb(255, 240, 230)
        note right of User: Annotation Phase
        User->>Browser: Open PDF viewer
        Browser->>API: GET /api/pdf/[uuid]
        API->>FS: Retrieve PDF file
        API-->>Browser: Stream PDF data
        Browser-->>User: Render PDF with react-pdf
        User->>Browser: Select text & create highlight
        Browser->>API: POST /api/highlights
        API->>DB: Store highlight data
        API-->>Browser: Confirm highlight saved
        Browser-->>User: Visual highlight confirmation
    end
    
    rect rgb(230, 255, 240)
        note right of User: Retrieval Phase
        User->>Browser: Return to PDF later
        Browser->>API: GET /api/pdf/[uuid]
        API->>FS: Retrieve PDF file
        API-->>Browser: Stream PDF data
        Browser->>API: GET /api/highlights/[pdfUuid]
        API->>DB: Retrieve highlight data
        API-->>Browser: Return all highlights
        Browser-->>User: Render PDF with all highlights
    end
```

## 🚀 Quick Start

<details open>
<summary><b>💻 Prerequisites</b></summary>
<br>

| Requirement | Version | Description |
|-------------|---------|-------------|
| Node.js | ≥ 18.x | JavaScript runtime |
| MongoDB | ≥ 5.0 | Database engine |
| Git | Any recent | Version control |

</details>

### ⚡ One-Minute Setup

```bash
# Clone, install, and run in development mode
git clone https://github.com/SumukhGoutam1910/pdf-annotator.git
cd pdf-annotator
npm install
npm run dev

# Application runs at http://localhost:3000
```

<details>
<summary><b>🔧 Detailed Installation Guide</b></summary>
<br>

### 1️⃣ Environment Setup

Create a `.env.local` file in the project root:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/pdf-annotator

# Auth (generate with `openssl rand -base64 32`)
JWT_SECRET=your-super-secure-jwt-secret-key-here

# Storage configuration
UPLOAD_DIR=./uploads
```

### 2️⃣ Database Options

<table>
  <tr>
    <th>Local MongoDB</th>
    <th>MongoDB Atlas (Cloud)</th>
  </tr>
  <tr>
    <td>
      1. Install MongoDB locally<br>
      2. Start service: <code>mongod</code><br>
      3. Collections are created automatically
    </td>
    <td>
      1. Create <a href="https://www.mongodb.com/cloud/atlas">Atlas account</a><br>
      2. Create new cluster<br>
      3. Get connection string & update <code>.env.local</code><br>
      4. Add your IP to allowlist
    </td>
  </tr>
</table>

### 3️⃣ Storage Preparation

```bash
# Create uploads directory
mkdir -p uploads
```

### 4️⃣ Launch Options

<table>
  <tr>
    <th width="50%">Development Mode</th>
    <th width="50%">Production Mode</th>
  </tr>
  <tr>
    <td>
      <pre><code>npm run dev</code></pre>
      Includes hot reload, debugging tools,<br>and detailed error messages.
    </td>
    <td>
      <pre><code>npm run build
npm start</code></pre>
      Optimized bundle with<br>performance enhancements.
    </td>
  </tr>
</table>

### 5️⃣ Verification Checklist

- ✅ Access front page at `http://localhost:3000`
- ✅ Create a new account with email verification
- ✅ Upload a PDF document
- ✅ Create and save highlights
- ✅ Verify database connection at `/api/admin/db-status`

</details>

### 📱 Supported Platforms

- ✅ **Desktop**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- ✅ **Mobile**: iOS Safari, Android Chrome
- ✅ **Tablet**: iPad OS, Android tablets
- ✅ **Server**: Any Node.js 18+ compatible environment

## 📊 Data Models

### MongoDB Schema Visualization

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String email "unique"
        String password "hashed"
        Date createdAt
        Date updatedAt
    }
    PDF {
        ObjectId _id PK
        String uuid "unique, v4"
        String originalName
        String fileName
        String filePath
        Number fileSize
        ObjectId userId FK
        Date createdAt
        Date updatedAt
    }
    HIGHLIGHT {
        ObjectId _id PK
        String uuid "unique, v4"
        String pdfUuid FK
        ObjectId userId FK
        Number pageNumber
        String highlightedText
        Object position "relative (0-1)"
        Object boundingBox "absolute px"
        String color "hex value"
        String note "optional"
        Date createdAt
        Date updatedAt
    }
    
    USER ||--o{ PDF : "owns"
    USER ||--o{ HIGHLIGHT : "creates"
    PDF ||--o{ HIGHLIGHT : "contains"
```

### Highlight Positioning System

<div align="center">
<table>
  <tr>
    <td align="center" width="50%">
      <strong>Relative Positioning</strong><br>
      <small>Scales across devices & zoom levels</small>
      <pre>
{
  position: {
    x: 0.23,      // 23% from left edge
    y: 0.45,      // 45% from top edge
    width: 0.15,  // 15% of page width
    height: 0.02  // 2% of page height
  }
}
      </pre>
    </td>
    <td align="center" width="50%">
      <strong>Absolute Positioning</strong><br>
      <small>Used for pixel-perfect rendering</small>
      <pre>
{
  boundingBox: {
    left: 245,    // pixels from left
    top: 890,     // pixels from top
    right: 400,   // pixels from left
    bottom: 910   // pixels from top
  }
}
      </pre>
    </td>
  </tr>
</table>
</div>

## 🔌 API Reference

### RESTful Endpoints

<table>
  <tr>
    <th>Domain</th>
    <th>Method</th>
    <th>Endpoint</th>
    <th>Purpose</th>
    <th>Auth</th>
  </tr>
  <tr>
    <td rowspan="3"><strong>Authentication</strong></td>
    <td><code>POST</code></td>
    <td><code>/api/auth/register</code></td>
    <td>Create new user account</td>
    <td>🔓</td>
  </tr>
  <tr>
    <td><code>POST</code></td>
    <td><code>/api/auth/login</code></td>
    <td>Authenticate user & get token</td>
    <td>🔓</td>
  </tr>
  <tr>
    <td><code>GET</code></td>
    <td><code>/api/auth/verify</code></td>
    <td>Verify JWT token validity</td>
    <td>🔒</td>
  </tr>
  <tr>
    <td rowspan="5"><strong>PDF Management</strong></td>
    <td><code>POST</code></td>
    <td><code>/api/pdf/upload</code></td>
    <td>Upload new PDF document</td>
    <td>🔒</td>
  </tr>
  <tr>
    <td><code>GET</code></td>
    <td><code>/api/pdf/list</code></td>
    <td>Get all user's PDFs</td>
    <td>🔒</td>
  </tr>
  <tr>
    <td><code>GET</code></td>
    <td><code>/api/pdf/[uuid]</code></td>
    <td>Download/stream PDF file</td>
    <td>🔒</td>
  </tr>
  <tr>
    <td><code>PATCH</code></td>
    <td><code>/api/pdf/[uuid]/rename</code></td>
    <td>Rename PDF document</td>
    <td>🔒</td>
  </tr>
  <tr>
    <td><code>DELETE</code></td>
    <td><code>/api/pdf/[uuid]/delete</code></td>
    <td>Delete PDF & highlights</td>
    <td>🔒</td>
  </tr>
  <tr>
    <td rowspan="3"><strong>Highlights</strong></td>
    <td><code>POST</code></td>
    <td><code>/api/highlights</code></td>
    <td>Create new highlight</td>
    <td>🔒</td>
  </tr>
  <tr>
    <td><code>GET</code></td>
    <td><code>/api/highlights/[pdfUuid]</code></td>
    <td>Get all highlights for PDF</td>
    <td>🔒</td>
  </tr>
  <tr>
    <td><code>DELETE</code></td>
    <td><code>/api/highlights/[uuid]</code></td>
    <td>Delete specific highlight</td>
    <td>🔒</td>
  </tr>
  <tr>
    <td><strong>Admin</strong></td>
    <td><code>GET</code></td>
    <td><code>/api/admin/db-status</code></td>
    <td>Check database health</td>
    <td>🔒</td>
  </tr>
</table>

<details>
<summary><b>📝 Example Requests & Responses</b></summary>
<br>

#### Creating a Highlight

```http
POST /api/highlights
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "pdfUuid": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "pageNumber": 2,
  "highlightedText": "This is an important sentence.",
  "position": {
    "x": 0.23,
    "y": 0.45,
    "width": 0.15,
    "height": 0.02
  },
  "boundingBox": {
    "left": 245,
    "top": 890,
    "right": 400, 
    "bottom": 910
  },
  "color": "#ffeb3b",
  "note": "Remember this for the presentation"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "uuid": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "message": "Highlight created successfully"
}
```

</details>

## 🔒 Security Architecture

<div align="center">

**Defense-in-Depth Approach**

![Security Rating](https://img.shields.io/badge/security-A+-brightgreen?style=for-the-badge)
</div>

<table>
  <tr>
    <th>Layer</th>
    <th>Protection</th>
    <th>Implementation</th>
  </tr>
  <tr>
    <td><strong>Authentication</strong></td>
    <td>JWT with expiration & refresh</td>
    <td>
      - Token signing with HMAC-SHA256<br>
      - 15-minute expiration with refresh tokens<br>
      - Secure HTTP-only cookies
    </td>
  </tr>
  <tr>
    <td><strong>Password Security</strong></td>
    <td>Industry-standard hashing</td>
    <td>
      - bcrypt with 12+ salt rounds<br>
      - Password complexity requirements<br>
      - Account lockout after failed attempts
    </td>
  </tr>
  <tr>
    <td><strong>Data Access</strong></td>
    <td>Strict user isolation</td>
    <td>
      - User ID verification on all routes<br>
      - MongoDB query filtering by userId<br>
      - Role-based access control
    </td>
  </tr>
  <tr>
    <td><strong>File Security</strong></td>
    <td>Safe storage practices</td>
    <td>
      - UUID-based naming to prevent enumeration<br>
      - MIME type validation<br>
      - Path traversal protection
    </td>
  </tr>
</table>

### 📂 Storage Infrastructure

PDFs are stored with a secure isolation model:

```mermaid
graph TD
    A[Upload Request] -->|Validate| B{File Check}
    B -->|Invalid| C[Return 400 Error]
    B -->|Valid| D[Generate UUID]
    D --> E[Store to uploads/UUID.pdf]
    E --> F[Store metadata in MongoDB]
    F --> G[ACL: Link to user ID]
```

The storage structure ensures separation of concerns:
- **Metadata in MongoDB**: Fast queries, scalable indexing
- **File content in filesystem**: Efficient streaming, lower DB load
- **UUID obfuscation**: Prevents enumeration attacks

## 🛠️ Technical Foundation

<div align="center">
<img src="https://img.shields.io/badge/react-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19"/>
<img src="https://img.shields.io/badge/next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 15"/>
<img src="https://img.shields.io/badge/mongodb-5-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB 5"/>
<img src="https://img.shields.io/badge/typescript-4.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 4.9"/>
<img src="https://img.shields.io/badge/tailwind%20css-3.3-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS"/>
</div>

### Core Libraries

| Category | Package | Purpose | Version |
|----------|---------|---------|---------|
| **PDF Rendering** | `react-pdf` | In-browser PDF display | ^7.0.0 |
| | `pdfjs-dist` | Text extraction & rendering | ^3.5.0 |
| | `pdf-lib` | PDF manipulation & annotation | ^1.17.1 |
| **Database** | `mongoose` | MongoDB ODM | ^7.0.0 |
| **Auth** | `jsonwebtoken` | JWT implementation | ^9.0.0 |
| | `bcryptjs` | Password hashing | ^2.4.3 |
| **UI** | `shadcn/ui` | Component system | ^0.3.0 |
| | `@radix-ui/*` | Accessible primitives | ^1.0.0 |
| **Utils** | `uuid` | UUID generation | ^9.0.0 |

## 🧪 Troubleshooting & Testing

### Interactive Debugging Checklist

<details>
<summary><b>🔄 Connection Issues</b></summary>
<br>

#### Database Connection

```mermaid
graph TD
    A[MongoDB Connection Failed] --> B{Is MongoDB running?}
    B -->|No| C[Start MongoDB service]
    B -->|Yes| D{Correct connection string?}
    D -->|No| E[Fix MONGODB_URI in .env.local]
    D -->|Yes| F{Network issue?}
    F -->|Yes| G[Check firewall/whitelist IP]
    F -->|No| H[Check logs for details]
```

#### PDF Display Issues

```mermaid
graph TD
    A[PDF Not Displaying] --> B{PDF.js worker configured?}
    B -->|No| C[Set pdfjs.GlobalWorkerOptions.workerSrc]
    B -->|Yes| D{File exists?}
    D -->|No| E[Check file path in uploads dir]
    D -->|Yes| F{CORS issue?}
    F -->|Yes| G[Check CORS headers]
    F -->|No| H[Check browser console]
```

</details>

<details>
<summary><b>📊 Performance Monitoring</b></summary>
<br>

Add performance monitoring with:

```javascript
// Add to _app.tsx
import { reportWebVitals } from 'next/web-vitals';

reportWebVitals(console.log);
```

Key metrics to monitor:
- TTFB (Time to First Byte): < 200ms
- FCP (First Contentful Paint): < 1.8s
- LCP (Largest Contentful Paint): < 2.5s
- PDF render time: < 1s for typical document

</details>

## 🔮 Roadmap & Vision

<div align="center">

![Roadmap](https://img.shields.io/badge/roadmap-2025--2026-blue?style=for-the-badge)

</div>

<table>
  <tr>
    <td align="center" width="25%">
      <h3>Q4 2025</h3>
      <ul>
        <li>🔍 Full-text search engine</li>
        <li>🖌️ Drawing annotations</li>
        <li>📝 Enhanced note system</li>
      </ul>
    </td>
    <td align="center" width="25%">
      <h3>Q1 2026</h3>
      <ul>
        <li>☁️ Cloud storage integration</li>
        <li>👥 Document sharing</li>
        <li>🔐 Role-based permissions</li>
      </ul>
    </td>
    <td align="center" width="25%">
      <h3>Q2 2026</h3>
      <ul>
        <li>🧠 AI-powered summaries</li>
        <li>📱 Mobile applications</li>
        <li>🌐 Offline capabilities</li>
      </ul>
    </td>
    <td align="center" width="25%">
      <h3>Q3 2026</h3>
      <ul>
        <li>🔄 Real-time collaboration</li>
        <li>🎯 OCR capabilities</li>
        <li>🔌 Third-party integrations</li>
      </ul>
    </td>
  </tr>
</table>

## 📜 License & Contribution

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

<div align="center">
  
**Made with ❤️ by [SumukhGoutam1910](https://github.com/SumukhGoutam1910)**

![Last Updated](https://img.shields.io/badge/last%20updated-September%202025-brightgreen)
![Status](https://img.shields.io/badge/status-active-success)
  
</div>
