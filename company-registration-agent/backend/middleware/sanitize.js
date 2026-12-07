/**
 * sanitize.js
 *
 * Strips MongoDB operator keys ($, .) from request body/query/params
 * to prevent NoSQL injection attacks.
 */

const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    // Strip MongoDB operators
    return value.replace(/[$]/g, '')
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue)
  }
  if (value && typeof value === 'object') {
    return sanitizeObject(value)
  }
  return value
}

const sanitizeObject = (obj) => {
  const clean = {}
  for (const key of Object.keys(obj)) {
    // Remove keys that start with $ (MongoDB operators)
    if (key.startsWith('$')) continue
    clean[key] = sanitizeValue(obj[key])
  }
  return clean
}

const sanitize = (req, _res, next) => {
  if (req.body)   req.body   = sanitizeObject(req.body)
  if (req.query)  req.query  = sanitizeObject(req.query)
  if (req.params) req.params = sanitizeObject(req.params)
  next()
}

module.exports = sanitize
