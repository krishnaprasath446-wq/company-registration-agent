const Notification = require('../models/Notification')

// GET /api/notifications — get all notifications for logged-in user
exports.getAll = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)

    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      readStatus: false,
    })

    res.json({ success: true, notifications, unreadCount })
  } catch (err) {
    next(err)
  }
}

// PUT /api/notifications/:id/read — mark one as read
exports.markRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { readStatus: true },
      { new: true }
    )
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' })
    }
    res.json({ success: true, notification })
  } catch (err) {
    next(err)
  }
}

// PUT /api/notifications/read-all — mark all as read
exports.markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, readStatus: false },
      { readStatus: true }
    )
    res.json({ success: true, message: 'All notifications marked as read.' })
  } catch (err) {
    next(err)
  }
}
