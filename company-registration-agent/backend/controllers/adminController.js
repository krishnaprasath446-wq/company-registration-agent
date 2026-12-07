const User        = require('../models/User')
const Application = require('../models/Application')
const Business    = require('../models/Business')
const Document    = require('../models/Document')
const { notify }  = require('../services/notificationService')

// ─── GET /api/admin/dashboard ────────────────────────────────────────────────

exports.getDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalApplications,
      pendingDocuments,
      pendingReview,
      changesRequested,
      completed,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Application.countDocuments(),
      Application.countDocuments({ currentStatus: 'Documents Pending' }),
      Application.countDocuments({ currentStatus: 'Expert Review Pending' }),
      Application.countDocuments({ currentStatus: 'Changes Requested' }),
      Application.countDocuments({ currentStatus: 'Completed' }),
    ])

    // Recent 5 applications
    const recentApplications = await Application.find()
      .populate('userId', 'name email')
      .populate('businessId', 'businessName businessStructure')
      .sort({ createdAt: -1 })
      .limit(5)

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalApplications,
        pendingDocuments,
        pendingReview,
        changesRequested,
        completed,
      },
      recentApplications,
    })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/admin/applications ─────────────────────────────────────────────

exports.getApplications = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query
    const filter = {}
    if (status) filter.currentStatus = status

    let query = Application.find(filter)
      .populate('userId',     'name email mobile')
      .populate('businessId', 'businessName businessStructure industry location')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))

    const [applications, total] = await Promise.all([
      query,
      Application.countDocuments(filter),
    ])

    res.json({ success: true, applications, total, page: Number(page), limit: Number(limit) })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/admin/applications/:id ─────────────────────────────────────────

exports.getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('userId',     'name email mobile createdAt')
      .populate('businessId')
      .populate('reviewedBy', 'name email')

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' })
    }

    // Also fetch documents for this application
    const documents = await Document.find({ applicationId: req.params.id })

    res.json({ success: true, application, documents })
  } catch (err) {
    next(err)
  }
}

// ─── PUT /api/admin/applications/:id/review ──────────────────────────────────

exports.reviewApplication = async (req, res, next) => {
  try {
    const { status, comment } = req.body
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required.' })
    }

    const application = await Application.findById(req.params.id)
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' })
    }

    application.currentStatus = status
    application.adminComment  = comment || ''
    application.reviewedBy    = req.user._id
    application.statusHistory.push({
      status,
      updatedBy: req.user._id,
      comment:   comment || 'Reviewed by admin',
    })
    await application.save()

    // Notify the applicant
    const notifType = status === 'Changes Requested' ? 'warning'
                    : status === 'Ready for Submission' ? 'success'
                    : 'info'

    await notify({
      userId:  application.userId,
      title:   'Application Reviewed',
      message: comment
        ? `Admin review: "${comment}" — Status: ${status}`
        : `Your application status has been updated to: ${status}`,
      type:    notifType,
      link:    '/tracking',
    })

    res.json({ success: true, application })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/admin/users ─────────────────────────────────────────────────────

exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query
    const [users, total] = await Promise.all([
      User.find({ role: 'customer' })
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      User.countDocuments({ role: 'customer' }),
    ])
    res.json({ success: true, users, total })
  } catch (err) {
    next(err)
  }
}
