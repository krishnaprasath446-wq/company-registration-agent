# RegAI — Autonomous Company Registration and Documentation Agent

An AI-powered full-stack web application that simplifies Indian company registration through intelligent guidance, automated document generation, and expert review workflows.

> **Built for:** Forward Deployed Engineer Interview Demonstration — Zolvit (Vakilsearch)

---

## 🌐 Live Demo

| Service    | URL                                      |
|------------|------------------------------------------|
| Frontend   | `http://localhost:5173` (local dev)      |
| Backend    | `http://localhost:5001` (local dev)      |
| API Health | `http://localhost:5001/api/health`       |

---

## 📋 Project Overview

RegAI guides entrepreneurs through the preliminary company registration process in India by:

- Understanding business requirements through natural-language AI conversations
- Recommending the right business structure (Pvt Ltd, LLP, OPC, Partnership, Sole Proprietorship)
- Generating personalised document checklists sourced from MCA requirements
- Generating draft registration documents (PDF/DOCX)
- Validating uploaded documents for missing fields and inconsistencies
- Tracking application progress through 12 workflow stages
- Enabling admin/legal expert review and feedback

> ⚠️ **Disclaimer:** This platform assists with document preparation only. It does not constitute legal advice and cannot officially register a company with any government authority. All generated documents are labelled DRAFT and require review by a qualified professional.

---

## 🏗️ Technology Stack

### Frontend
- React.js 18 + Vite 4
- React Router v6
- Tailwind CSS v3
- Axios
- Lucide React (icons)

### Backend
- Node.js 18 + Express.js 5
- MongoDB + Mongoose 8
- JWT Authentication
- Bcrypt (password hashing)
- Joi (input validation)
- Helmet (security headers)
- express-rate-limit
- Multer (file uploads)
- PDFKit (PDF generation)
- pdf-parse (text extraction)

### AI
- Google Gemini API (`@google/genai`)
- Hybrid tool-calling architecture
- 9 agent tools with real database access
- Context-aware conversation history

### Database
- MongoDB Atlas (cloud)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 10+
- MongoDB Atlas account
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/krishnaprasath446-wq/company-registration-agent.git
cd company-registration-agent/company-registration-agent
```

### 2. Backend setup

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials
npm install
npm run dev
```

### 3. Frontend setup

```bash
cd frontend
cp .env.example .env
# Edit .env — set VITE_API_URL=http://localhost:5001/api
npm install
npm run dev
```

### 4. Seed admin account (first time only)

```bash
curl -s -X POST http://localhost:5001/api/auth/seed-admin \
  -H "Content-Type: application/json" \
  -d '{"secret":"your_ADMIN_SEED_SECRET_from_env"}'
```

Open **http://localhost:5173** in your browser.

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

| Variable           | Description                              | Required |
|--------------------|------------------------------------------|----------|
| `PORT`             | Server port (default: 5001)              | No       |
| `NODE_ENV`         | `development` or `production`            | Yes      |
| `MONGO_URI`        | MongoDB Atlas connection string          | Yes      |
| `JWT_SECRET`       | Strong random string for JWT signing     | Yes      |
| `JWT_EXPIRES_IN`   | Token expiry (default: `7d`)             | No       |
| `GEMINI_API_KEY`   | Google AI Studio API key                 | Yes      |
| `CLIENT_URL`       | Frontend URL for CORS                    | Yes      |
| `ADMIN_SEED_SECRET`| Secret for seeding the admin account     | Dev only |
| `ADMIN_EMAIL`      | Admin email (seed)                       | Dev only |
| `ADMIN_PASSWORD`   | Admin password (seed)                    | Dev only |

### Frontend (`frontend/.env`)

| Variable        | Description                | Required |
|-----------------|----------------------------|----------|
| `VITE_API_URL`  | Backend API base URL       | Yes      |

---

## 📁 Project Structure

```
company-registration-agent/
├── backend/
│   ├── config/           # Database connection
│   ├── controllers/      # Route handlers
│   │   ├── authController.js
│   │   ├── businessController.js
│   │   ├── applicationController.js
│   │   ├── documentController.js
│   │   ├── aiController.js
│   │   ├── notificationController.js
│   │   └── adminController.js
│   ├── middleware/        # Auth, roles, error handling, sanitization
│   ├── models/           # Mongoose schemas
│   │   ├── User.js
│   │   ├── Business.js
│   │   ├── Application.js
│   │   ├── Document.js
│   │   ├── AIConversation.js
│   │   ├── RegistrationRules.js
│   │   └── Notification.js
│   ├── routes/           # Express routers
│   ├── services/
│   │   ├── aiAgent.js          # Gemini AI agent with 9 tools
│   │   ├── registrationRules.js # Verified MCA rules database
│   │   ├── notificationService.js
│   │   └── documentGenerator.js
│   ├── uploads/          # Uploaded files (gitignored)
│   ├── .env.example
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── Sidebar.jsx
    │   │   ├── ProgressTracker.jsx
    │   │   ├── DocumentUpload.jsx
    │   │   └── ErrorBoundary.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Home.jsx               # Landing page
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── BusinessRegistration.jsx  # 5-step onboarding
    │   │   ├── AIAssistant.jsx           # AI chat interface
    │   │   ├── Recommendations.jsx       # AI recommendations
    │   │   ├── Documents.jsx             # Upload + generate
    │   │   ├── ApplicationTracking.jsx   # 12-stage tracker
    │   │   ├── Notifications.jsx
    │   │   ├── Profile.jsx
    │   │   ├── AdminDashboard.jsx
    │   │   ├── AdminApplicationReview.jsx
    │   │   └── NotFound.jsx
    │   ├── services/
    │   │   └── api.js        # Axios client + all API calls
    │   └── styles/
    │       └── global.css    # Tailwind + design system
    ├── .env.example
    ├── vercel.json
    └── vite.config.js
```

---

## 🔌 API Reference

### Authentication
| Method | Endpoint                      | Description              | Auth |
|--------|-------------------------------|--------------------------|------|
| POST   | `/api/auth/register`          | Create account           | —    |
| POST   | `/api/auth/login`             | Login + get JWT          | —    |
| GET    | `/api/auth/profile`           | Get own profile          | ✅   |
| PUT    | `/api/auth/profile`           | Update name/mobile       | ✅   |
| PUT    | `/api/auth/change-password`   | Change password          | ✅   |
| POST   | `/api/auth/seed-admin`        | Create admin (dev only)  | —    |

### Business
| Method | Endpoint            | Description              | Auth |
|--------|---------------------|--------------------------|------|
| POST   | `/api/business`     | Create/update business   | ✅   |
| GET    | `/api/business`     | Get own business         | ✅   |
| PUT    | `/api/business/:id` | Update business          | ✅   |

### Applications
| Method | Endpoint                        | Description          | Auth |
|--------|---------------------------------|----------------------|------|
| POST   | `/api/applications`             | Create application   | ✅   |
| GET    | `/api/applications`             | List my applications | ✅   |
| GET    | `/api/applications/:id`         | Get application      | ✅   |
| PUT    | `/api/applications/:id/status`  | Update status        | ✅   |

### Documents
| Method | Endpoint                      | Description          | Auth |
|--------|-------------------------------|----------------------|------|
| POST   | `/api/documents/upload`       | Upload file          | ✅   |
| GET    | `/api/documents/:applicationId` | List documents     | ✅   |
| POST   | `/api/documents/validate`     | Validate document    | ✅   |
| POST   | `/api/documents/generate`     | Generate PDF draft   | ✅   |
| GET    | `/api/documents/download/:id` | Download file        | ✅   |

### AI
| Method | Endpoint                      | Description              | Auth |
|--------|-------------------------------|--------------------------|------|
| POST   | `/api/ai/chat`                | AI chat + tool calling   | ✅   |
| POST   | `/api/ai/analyze-business`    | Analyse + recommend      | ✅   |
| POST   | `/api/ai/generate-checklist`  | MCA document checklist   | ✅   |
| GET    | `/api/ai/conversation`        | Get chat history         | ✅   |
| DELETE | `/api/ai/conversation`        | Clear chat history       | ✅   |

### Admin (admin role only)
| Method | Endpoint                              | Description          |
|--------|---------------------------------------|----------------------|
| GET    | `/api/admin/dashboard`                | Stats + recent apps  |
| GET    | `/api/admin/applications`             | All applications     |
| GET    | `/api/admin/applications/:id`         | Application detail   |
| PUT    | `/api/admin/applications/:id/review`  | Review + notify      |
| GET    | `/api/admin/users`                    | All users            |

### Notifications
| Method | Endpoint                      | Description          |
|--------|-------------------------------|----------------------|
| GET    | `/api/notifications`          | Get all              |
| PUT    | `/api/notifications/:id/read` | Mark one read        |
| PUT    | `/api/notifications/read-all` | Mark all read        |

---

## 🤖 AI Agent Architecture

The AI agent uses a **hybrid tool architecture**:

1. The user sends a message
2. The backend detects intent (status check, missing info, recommendations, etc.)
3. Relevant tools are pre-executed against the live database
4. Tool results are injected as context into the Gemini prompt
5. Gemini generates a response grounded in real data

### 9 Agent Tools

| Tool | Description |
|------|-------------|
| `analyzeBusinessRequirements` | Reads user's business profile from DB |
| `identifyRegistrationOptions` | Returns verified structure recommendations |
| `generateDocumentChecklist` | Returns MCA-sourced document requirements |
| `checkMissingInformation` | Identifies gaps in user's profile |
| `validateBusinessDetails` | Checks share %, founder counts, etc. |
| `generateDocumentDraft` | Guides user to document generation |
| `retrieveApplicationStatus` | Fetches live application status from DB |
| `createFollowUpQuestion` | Generates targeted questions for missing info |
| `notifyUser` | Creates in-app notifications |

---

## 📊 Application Workflow (12 Stages)

```
1.  Application Created
2.  Business Information Pending
3.  AI Requirement Analysis Completed
4.  Document Checklist Generated
5.  Documents Pending
6.  Documents Uploaded
7.  Document Validation Completed
8.  Expert Review Pending
9.  Changes Requested
10. Ready for Submission
11. Submitted          ← Only when actual authorized submission occurs
12. Completed          ← Only after verified completion
```

---

## 🔒 Security Implementation

- **Password hashing**: bcrypt with 12 salt rounds
- **Authentication**: JWT (7-day expiry, Bearer token)
- **Authorization**: Role-based middleware (`customer` / `admin`)
- **Input validation**: Joi schemas on all API endpoints
- **NoSQL injection protection**: Custom sanitization middleware strips `$` operators
- **Security headers**: Helmet (X-Frame-Options, HSTS, X-Content-Type, Referrer-Policy)
- **Rate limiting**: 150 req/15min general, 20 auth, 30 AI chat
- **CORS**: Whitelist-only origin policy
- **File upload security**: MIME type validation, 5MB limit, extension allowlist
- **Secrets**: All credentials in `.env`, never committed

---

## 🚢 Deployment

### Frontend → Vercel

1. Push to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Set environment variable: `VITE_API_URL=https://your-backend.onrender.com/api`
4. Deploy

### Backend → Render

1. Connect GitHub repo in [render.com](https://render.com)
2. Set build command: `npm install`
3. Set start command: `node server.js`
4. Set environment variables (MONGO_URI, JWT_SECRET, GEMINI_API_KEY, CLIENT_URL)
5. Deploy

### Database → MongoDB Atlas

Already configured. Ensure your Render/production server IP is in the Atlas IP allowlist (or allow `0.0.0.0/0` for all IPs).

---

## 📝 Git Commit History

```
1. Initial project setup
2. Created React frontend (Vite + Tailwind)
3. Created Express backend
4. Implemented authentication (JWT + bcrypt)
5. Added business onboarding (5-step form)
6. Integrated MongoDB Atlas
7. Implemented AI registration agent (Gemini)
8. Added document generation (PDFKit)
9. Added document validation (pdf-parse)
10. Implemented application tracking (12 stages)
11. Created admin dashboard and review workflow
12. Security hardening + deployment configuration
```

---

## 🧪 Test Accounts

| Role     | Email                     | Password        |
|----------|---------------------------|-----------------|
| Customer | `arjun.test@regai.in`     | `NewPass@5678`  |
| Admin    | `admin@regai.in`          | `Admin@1234`    |

---

## 📚 Official Sources Used

- [Ministry of Corporate Affairs](https://www.mca.gov.in/) — Company registration rules
- [Startup India](https://www.startupindia.gov.in/) — Startup registration guidance
- [GST Portal](https://www.gst.gov.in/) — GST registration requirements

---

## 👤 Author

**Krishnaprasath**
- GitHub: [@krishnaprasath446-wq](https://github.com/krishnaprasath446-wq)

---

*Built with ❤️ using the MERN stack + Gemini AI*
