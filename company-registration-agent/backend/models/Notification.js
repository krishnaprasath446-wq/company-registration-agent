const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    title:   { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['info', 'success', 'warning', 'error'],
      default: 'info',
    },
    readStatus: { type: Boolean, default: false },
    link:       { type: String },   // optional deep-link path
  },
  { timestamps: true }
)

notificationSchema.index({ userId: 1, readStatus: 1 })

module.exports = mongoose.model('Notification', notificationSchema)
