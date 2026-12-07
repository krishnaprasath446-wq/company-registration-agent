const Application = require('../models/Application')
const Business    = require('../models/Business')
const { notify }  = require('../services/notificationService')

// ─── POST /api/applications ──────────────────────────────────────────────────

exports.create = async (req, res, next) => {
  try {
    // One application per user (for now)
    const existing = await Application.findOne({ userId: req.user._id })
    if (existing) {
      return res.status(409).json({
        success: true,
        message: 'Application already exists.',
        application: existing,
      })
    }

    const business = await Business.findOne({ userId: req.user._id })

    const application = await Application.create({
      userId:           req.user._id,
      businessId:       business?._id,
      registrationType: req.body.registrationType,
      currentStatus:    'Application Created',
      statusHistory: [{
        status:    'Application Created',
        updatedBy: req.user._id,
        comment:   'Application initiated by user',
      }],
    })

    res.status(201).json({ success: true, application })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/applications ───────────────────────────────────────────────────

exports.getAll = async (req, res, next) => {
  try {
    const applications = await Application.find({ userId: req.user._id })
      .populate('businessId', 'businessName businessStructure industry')
      .sort({ createdAt: -1 })
    res.json({ success: true, applications })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/applications/:id ───────────────────────────────────────────────

exports.getById = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id:    req.params.id,
      userId: req.user._id,
    }).populate('businessId')
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' })
    }
    res.json({ success: true, application })
  } catch (err) {
    next(err)
  }
}

// ─── PUT /api/applications/:id/status ────────────────────────────────────────

exports.updateStatus = async (req, res, next) => {
  try {
    const { status, comment } = req.body
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required.' })
    }

    const application = await Application.findOne({
      _id:    req.params.id,
      userId: req.user._id,
    })
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' })
    }

    application.currentStatus = status
    application.statusHistory.push({
      status,
      updatedBy: req.user._id,
      comment:   comment || '',
    })
    await application.save()

    // Notify user of status change
    await notify({
      userId:  req.user._id,
      title:   'Application Status Updated',
      message: `Your application status has been updated to: ${status}`,
      type:    'info',
      link:    '/tracking',
    })

    res.json({ success: true, application })
  } catch (err) {
    next(err)
  }
}
