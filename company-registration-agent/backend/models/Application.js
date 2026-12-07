const mongoose = require('mongoose')

// Simple unique application number — no uuid needed
const generateAppNumber = () => {
  const ts   = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `REG-${ts}-${rand}`
}
const APPLICATION_STATUSES = [
  'Application Created',
  'Business Information Pending',
  'AI Requirement Analysis Completed',
  'Document Checklist Generated',
  'Documents Pending',
  'Documents Uploaded',
  'Document Validation Completed',
  'Expert Review Pending',
  'Changes Requested',
  'Ready for Submission',
  'Submitted',
  'Completed',
]

const statusHistorySchema = new mongoose.Schema({
  status:    { type: String },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  comment:   { type: String },
  timestamp: { type: Date, default: Date.now },
}, { _id: false })

const checklistItemSchema = new mongoose.Schema({
  documentType: String,
  description:  String,
  required:     { type: Boolean, default: true },
  status: {
    type:    String,
    enum:    ['pending', 'uploaded', 'validated', 'rejected'],
    default: 'pending',
  },
}, { _id: false })

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Business',
    },
    applicationNumber: {
      type:    String,
      unique:  true,
      default: generateAppNumber,
    },
    registrationType: {
      type: String,
      enum: [
        'Private Limited Company',
        'Limited Liability Partnership',
        'One Person Company',
        'Partnership Firm',
        'Sole Proprietorship',
      ],
    },
    currentStatus: {
      type:    String,
      enum:    APPLICATION_STATUSES,
      default: 'Application Created',
    },
    checklist:     [checklistItemSchema],
    statusHistory: [statusHistorySchema],

    adminComment:  { type: String },
    reviewedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
)

applicationSchema.index({ userId: 1 })
applicationSchema.index({ currentStatus: 1 })

module.exports = mongoose.model('Application', applicationSchema)
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES
