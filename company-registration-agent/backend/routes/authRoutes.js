const express = require('express')
const router  = express.Router()

const protect = require('../middleware/authMiddleware')
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  seedAdmin,
} = require('../controllers/authController')

// Public
router.post('/register',   register)
router.post('/login',      login)
router.post('/seed-admin', seedAdmin)   // dev-only, guarded by secret

// Protected (JWT required)
router.get( '/profile',         protect, getProfile)
router.put( '/profile',         protect, updateProfile)
router.put( '/change-password', protect, changePassword)

module.exports = router
