const mongoose = require('mongoose')

const validationResultSchema = new mongoose.Schema({
  field:   String,
  status:  { type: String, enum: ['ok', 'warning', 'error'] },
  message: String,
}, { _id: false })

const documentSchema = new mongoose.Schema(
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
    documentType: {
      type: String,
      enum: [
        'Identity Proof',
        'Address Proof',
        'PAN Card',
        'Aadhaar Card',
        'Passport Photo',
        'Digital Signature Certificate',
        'Registered Office Proof',
        'NOC from Owner',
        'Partnership Deed',
        'LLP Agreement',
        'MOA Draft',
        'AOA Draft',
        'Founder Information Sheet',
        'Company Incorporation Sheet',
        'Business Declaration',
        'Other',
      ],
    },
    originalName:  { type: String },
    fileLocation:  { type: String },   // relative path in uploads/
    mimeType:      { type: String },
    sizeBytes:     { type: Number },

    validationStatus: {
      type:    String,
      enum:    ['pending', 'passed', 'failed', 'warning'],
      default: 'pending',
    },
    validationResults: [validationResultSchema],
    extractedText:     { type: String },   // from pdf-parse

    isGenerated: { type: Boolean, default: false },  // true for AI-generated drafts
    version:     { type: Number, default: 1 },
  },
  { timestamps: true }
)

documentSchema.index({ userId: 1, applicationId: 1 })

module.exports = mongoose.model('Document', documentSchema)
