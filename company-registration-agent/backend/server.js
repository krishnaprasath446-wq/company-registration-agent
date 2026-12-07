require('dotenv').config()

const express   = require('express')
const cors      = require('cors')
const helmet    = require('helmet')
const rateLimit = require('express-rate-limit')
const path      = require('path')
const fs        = require('fs')

const connectDB      = require('./config/db')
const errorHandler   = require('./middleware/errorHandler')
const sanitize       = require('./middleware/sanitize')

const authRoutes         = require('./routes/authRoutes')
const businessRoutes     = require('./routes/businessRoutes')
const applicationRoutes  = require('./routes/applicationRoutes')
const documentRoutes     = require('./routes/documentRoutes')
const aiRoutes           = require('./routes/aiRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const adminRoutes        = require('./routes/adminRoutes')

// ─── App ──────────────────────────────────────────────────────────────────────

const app = express()
connectDB()

// ─── Security headers (helmet) ────────────────────────────────────────────────

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow uploads to be served
  contentSecurityPolicy: false,                          // disabled for API-only server
}))

// ─── CORS ─────────────────────────────────────────────────────────────────────

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(o => o.trim())

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (Postman, curl) in development
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
      cb(null, true)
    } else {
      cb(new Error(`CORS: origin ${origin} not allowed`))
    }
  },
  credentials:     true,
  methods:         ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders:  ['Content-Type', 'Authorization'],
}))

// ─── Rate limiting ─────────────────────────────────────────────────────────────

// General API — 150 requests per 15 minutes per IP
app.use('/api', rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             150,
  standardHeaders: true,
  legacyHeaders:   false,
  message:         { success: false, message: 'Too many requests. Please try again later.' },
  skip: (req) => req.path === '/health', // don't rate-limit health checks
}))

// Auth routes — 20 per 15 minutes (brute-force protection)
app.use('/api/auth/login',    rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { success: false, message: 'Too many login attempts. Wait 15 minutes.' } }))
app.use('/api/auth/register', rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: { success: false, message: 'Too many registrations from this IP.' } }))

// AI chat — 30 per 15 minutes (Gemini quota protection)
app.use('/api/ai/chat', rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { success: false, message: 'AI chat rate limit reached. Please wait.' } }))

// ─── Body parsers ─────────────────────────────────────────────────────────────

app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true, limit: '5mb' }))
app.use(sanitize) // NoSQL injection protection

// ─── Request logger (dev only) ────────────────────────────────────────────────

if (process.env.NODE_ENV === 'development') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`)
    next()
  })
}

// ─── Static uploads (with security: only serve known mime types) ──────────────

const UPLOAD_DIR = path.join(__dirname, 'uploads')
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

app.use('/uploads', (req, res, next) => {
  const ext = path.extname(req.path).toLowerCase()
  const allowed = ['.pdf', '.jpg', '.jpeg', '.png']
  if (!allowed.includes(ext)) {
    return res.status(403).json({ success: false, message: 'File type not served.' })
  }
  next()
}, express.static(UPLOAD_DIR, { dotfiles: 'deny' }))

// ─── Health check ─────────────────────────────────────────────────────────────

app.get('/api/health', (_req, res) => {
  res.json({
    success:     true,
    message:     'RegAI API is running.',
    environment: process.env.NODE_ENV,
    timestamp:   new Date(),
  })
})

// ─── API Routes ───────────────────────────────────────────────────────────────

app.use('/api/auth',          authRoutes)
app.use('/api/business',      businessRoutes)
app.use('/api/applications',  applicationRoutes)
app.use('/api/documents',     documentRoutes)
app.use('/api/ai',            aiRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/admin',         adminRoutes)

// ─── 404 ──────────────────────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.url}` })
})

// ─── Global error handler ─────────────────────────────────────────────────────

app.use(errorHandler)

// ─── Start ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5001
app.listen(PORT, () => {
  console.log(`🚀  Server running on http://localhost:${PORT}`)
  console.log(`📋  Environment: ${process.env.NODE_ENV}`)
  console.log(`🔒  Security: helmet + CORS + rate-limiting enabled`)
})
