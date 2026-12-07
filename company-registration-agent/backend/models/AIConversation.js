const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
  role:      { type: String, enum: ['user', 'assistant'], required: true },
  content:   { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: false })

const aiConversationSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Application',
    },
    messages: [messageSchema],
    context: {
      businessStructure:  String,
      lastAnalyzedAt:     Date,
    },
  },
  { timestamps: true }
)

aiConversationSchema.index({ userId: 1, applicationId: 1 })

module.exports = mongoose.model('AIConversation', aiConversationSchema)
