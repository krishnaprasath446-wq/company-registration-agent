require('dotenv').config()

const express      = require('express')
const cors         = require('cors')
const helmet       = require('helmet')
const rateLimit    = require('express-rate-limit')
const path         = require('path')

const connectDB      = require('./config/db')
const errorHandler   = require('./middleware/errorHandler')

const authRoutes         = require('./routes/authRoutes')
const businessRoutes     = require('./routes/businessRoutes')
const applicationRoutes  = require('./routes/applicationRoutes')
const documentRoutes     = require('./routes/documentRoutes')
const aiRoutes           = require('./routes/aiRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const adminRoutes        = require('./routes/adminRoutes')

// ─── App setup ───────────────────────────────────────────────────────────────

const app = express()

// Connect to MongoDB
connectDB()

// ─── Security middleware ──────────────────────────────────────────────────────

app.use(helmet())

app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))

// Rate limiting: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      100,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
})
app.use('/api', limiter)

// Stricter limiter on auth routes (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      20,
  message: { success: false, message: 'Too many login attempts. Please wait 15 minutes.' },
})
app.use('/api/auth', authLimiter)

// ─── Body parsers ─────────────────────────────────────────────────────────────

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// ─── Static files (uploaded documents) ───────────────────────────────────────

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ─── Health check ─────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'RegAI API is running.', timestamp: new Date() })
})

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/api/auth',          authRoutes)
app.use('/api/business',      businessRoutes)
app.use('/api/applications',  applicationRoutes)
app.use('/api/documents',     documentRoutes)
app.use('/api/ai',            aiRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/admin',         adminRoutes)

// ─── 404 handler ──────────────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.url} not found.` })
})

// ─── Global error handler ─────────────────────────────────────────────────────

app.use(errorHandler)

// ─── Start server ─────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`🚀  Server running on http://localhost:${PORT}`)
  console.log(`📋  Environment: ${process.env.NODE_ENV}`)
})
