const errorHandler = (err, req, res, _next) => {
  const isDev = process.env.NODE_ENV === 'development'

  // Always log full error on server
  console.error(`[ERROR] ${req.method} ${req.url} — ${err.message}`)
  if (isDev && err.stack) console.error(err.stack)

  // ── Mongoose validation error ──
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message)
    return res.status(400).json({ success: false, message: messages.join('. ') })
  }

  // ── Mongoose duplicate key ──
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field'
    return res.status(409).json({
      success: false,
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`,
    })
  }

  // ── Mongoose CastError (bad ObjectId) ──
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format.' })
  }

  // ── JWT errors ──
  if (err.name === 'JsonWebTokenError') return res.status(401).json({ success: false, message: 'Invalid token.' })
  if (err.name === 'TokenExpiredError') return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' })

  // ── Multer errors ──
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ success: false, message: 'File is too large. Maximum size is 5 MB.' })
  if (err.code === 'LIMIT_UNEXPECTED_FILE') return res.status(400).json({ success: false, message: 'Unexpected file field.' })

  // ── CORS errors ──
  if (err.message?.startsWith('CORS:')) return res.status(403).json({ success: false, message: 'CORS policy violation.' })

  // ── Default ──
  const statusCode = err.status || err.statusCode || 500
  res.status(statusCode).json({
    success: false,
    message: isDev ? err.message : (statusCode < 500 ? err.message : 'An unexpected error occurred. Please try again.'),
    ...(isDev && { stack: err.stack }),
  })
}

module.exports = errorHandler
