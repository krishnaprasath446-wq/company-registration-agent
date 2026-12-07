const jwt    = require('jsonwebtoken')
const Joi    = require('joi')
const User   = require('../models/User')
const { notify } = require('../services/notificationService')

// ─── Helper ──────────────────────────────────────────────────────────────────

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })

// ─── Register ────────────────────────────────────────────────────────────────

const registerSchema = Joi.object({
  name:     Joi.string().min(2).max(60).trim().required(),
  email:    Joi.string().email().lowercase().required(),
  mobile:   Joi.string().pattern(/^[6-9]\d{9}$/).required().messages({
    'string.pattern.base': 'Enter a valid 10-digit Indian mobile number',
  }),
  password: Joi.string().min(8).required().messages({
    'string.min': 'Password must be at least 8 characters',
  }),
})

exports.register = async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body, { abortEarly: false })
    if (error) {
      const messages = error.details.map((d) => d.message).join('. ')
      return res.status(400).json({ success: false, message: messages })
    }

    const { name, email, mobile, password } = value

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    // passwordHash field is set here; the pre-save hook bcrypts it
    const user  = await User.create({ name, email, mobile, passwordHash: password })
    const token = generateToken(user._id)

    // Send welcome notification
    await notify({
      userId:  user._id,
      title:   'Welcome to RegAI!',
      message: 'Your account has been created. Start by filling in your business details to get a personalised registration recommendation.',
      type:    'success',
      link:    '/business',
    })

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user,
    })
  } catch (err) {
    next(err)
  }
}

// ─── Login ───────────────────────────────────────────────────────────────────

const loginSchema = Joi.object({
  email:    Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
})

exports.login = async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message })
    }

    const { email, password } = value

    // Must select passwordHash explicitly (it is stripped from default queries via toJSON)
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const token = generateToken(user._id)

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: user.toJSON(),
    })
  } catch (err) {
    next(err)
  }
}

// ─── Get Profile ─────────────────────────────────────────────────────────────

exports.getProfile = async (req, res, next) => {
  try {
    res.json({ success: true, user: req.user })
  } catch (err) {
    next(err)
  }
}

// ─── Update Profile ──────────────────────────────────────────────────────────

const updateProfileSchema = Joi.object({
  name:   Joi.string().min(2).max(60).trim().optional(),
  mobile: Joi.string().pattern(/^[6-9]\d{9}$/).optional().messages({
    'string.pattern.base': 'Enter a valid 10-digit Indian mobile number',
  }),
})

exports.updateProfile = async (req, res, next) => {
  try {
    const { error, value } = updateProfileSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message })
    }

    const updates = {}
    if (value.name)   updates.name   = value.name
    if (value.mobile) updates.mobile = value.mobile

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update.' })
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true, runValidators: true,
    })
    res.json({ success: true, message: 'Profile updated.', user })
  } catch (err) {
    next(err)
  }
}

// ─── Change Password ─────────────────────────────────────────────────────────

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword:     Joi.string().min(8).required().messages({
    'string.min': 'New password must be at least 8 characters',
  }),
})

exports.changePassword = async (req, res, next) => {
  try {
    const { error, value } = changePasswordSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message })
    }

    const { currentPassword, newPassword } = value

    // Fetch user with passwordHash for comparison
    const user = await User.findById(req.user._id)
    const isMatch = await user.comparePassword(currentPassword)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' })
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from the current password.',
      })
    }

    // Setting passwordHash triggers the pre-save bcrypt hook
    user.passwordHash = newPassword
    await user.save()

    res.json({ success: true, message: 'Password changed successfully.' })
  } catch (err) {
    next(err)
  }
}

// ─── Seed Admin (dev-only) ───────────────────────────────────────────────────
// POST /api/auth/seed-admin — creates one admin account if none exists.
// Protected by ADMIN_SEED_SECRET env variable so it cannot be called in production without the key.

exports.seedAdmin = async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ success: false, message: 'Not available in production.' })
    }

    const { secret } = req.body
    if (!secret || secret !== process.env.ADMIN_SEED_SECRET) {
      return res.status(403).json({ success: false, message: 'Invalid seed secret.' })
    }

    const existing = await User.findOne({ role: 'admin' })
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An admin account already exists.',
        email: existing.email,
      })
    }

    const admin = await User.create({
      name:         'Admin',
      email:        process.env.ADMIN_EMAIL    || 'admin@regai.in',
      mobile:       process.env.ADMIN_MOBILE   || '9000000000',
      passwordHash: process.env.ADMIN_PASSWORD || 'Admin@1234',
      role:         'admin',
    })

    const token = generateToken(admin._id)
    res.status(201).json({
      success: true,
      message: 'Admin account created.',
      token,
      user: admin.toJSON(),
    })
  } catch (err) {
    next(err)
  }
}
