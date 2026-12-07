const Business = require('../models/Business')

// POST /api/business
exports.createOrUpdate = async (req, res, next) => {
  try {
    let business = await Business.findOne({ userId: req.user._id })

    if (business) {
      // Update existing
      Object.assign(business, req.body)
      await business.save()
    } else {
      business = await Business.create({ ...req.body, userId: req.user._id })
    }

    res.status(200).json({ success: true, business })
  } catch (err) {
    next(err)
  }
}

// GET /api/business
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

// GET /api/business/:id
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

// PUT /api/business/:id
exports.update = async (req, res, next) => {
  try {
    const business = await Business.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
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
