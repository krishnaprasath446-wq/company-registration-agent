const Joi          = require('joi')
const Business     = require('../models/Business')
const Application  = require('../models/Application')
const { notify }   = require('../services/notificationService')

// ─── Validation schemas ───────────────────────────────────────────────────────

const founderSchema = Joi.object({
  name:         Joi.string().trim().allow('').optional(),
  email:        Joi.string().email().lowercase().allow('').optional(),
  mobile:       Joi.string().pattern(/^[6-9]\d{9}$/).allow('').optional(),
  designation:  Joi.string().trim().allow('').optional(),
  sharePercent: Joi.number().min(0).max(100).optional(),
})

const businessSchema = Joi.object({
  businessName:        Joi.string().trim().allow('').optional(),
  businessActivity:    Joi.string().trim().allow('').optional(),
  industry:            Joi.string().optional(),
  location:            Joi.object({
    state:   Joi.string().trim().allow('').optional(),
    city:    Joi.string().trim().allow('').optional(),
    pincode: Joi.string().trim().allow('').optional(),
  }).optional(),
  numberOfFounders:    Joi.number().min(1).optional(),
  founders:            Joi.array().items(founderSchema).optional(),
  businessStructure:   Joi.string().optional(),
  estimatedInvestment: Joi.string().optional(),
  businessObjectives:  Joi.string().trim().allow('').optional(),
  additionalNotes:     Joi.string().trim().allow('').optional(),
  isComplete:          Joi.boolean().optional(),
})

// ─── POST /api/business  (create or update) ──────────────────────────────────

exports.createOrUpdate = async (req, res, next) => {
  try {
    const { error, value } = businessSchema.validate(req.body, { abortEarly: false })
    if (error) {
      const msg = error.details.map((d) => d.message).join('. ')
      return res.status(400).json({ success: false, message: msg })
    }

    let business = await Business.findOne({ userId: req.user._id })

    if (business) {
      Object.assign(business, value)
      await business.save()
    } else {
      business = await Business.create({ ...value, userId: req.user._id })

      // Auto-create an Application record when business profile is first created
      const existing = await Application.findOne({ userId: req.user._id })
      if (!existing) {
        await Application.create({
          userId:        req.user._id,
          businessId:    business._id,
          currentStatus: 'Business Information Pending',
          statusHistory: [{
            status:    'Business Information Pending',
            updatedBy: req.user._id,
            comment:   'Business profile created',
          }],
        })
      }
    }

    // If form is marked complete, notify the user
    if (value.isComplete) {
      await notify({
        userId:  req.user._id,
        title:   'Business Information Complete',
        message: 'Your business details have been saved. The AI will now analyse your requirements.',
        type:    'success',
        link:    '/ai-assistant',
      })
    }

    res.status(200).json({ success: true, business })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/business ───────────────────────────────────────────────────────

exports.getMyBusiness = async (req, res, next) => {
  try {
    const business = await Business.findOne({ userId: req.user._id })
    if (!business) {
      return res.status(404).json({ success: false, message: 'No business profile found.' })
    }
    res.json({ success: true, business })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/business/:id ───────────────────────────────────────────────────

exports.getById = async (req, res, next) => {
  try {
    const business = await Business.findOne({ _id: req.params.id, userId: req.user._id })
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found.' })
    }
    res.json({ success: true, business })
  } catch (err) {
    next(err)
  }
}

// ─── PUT /api/business/:id ───────────────────────────────────────────────────

exports.update = async (req, res, next) => {
  try {
    const { error, value } = businessSchema.validate(req.body, { abortEarly: false })
    if (error) {
      const msg = error.details.map((d) => d.message).join('. ')
      return res.status(400).json({ success: false, message: msg })
    }

    const business = await Business.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      value,
      { new: true, runValidators: true }
    )
    if (!business) {
      return res.status(404).json({ success: false, message: 'Business not found.' })
    }
    res.json({ success: true, business })
  } catch (err) {
    next(err)
  }
}
