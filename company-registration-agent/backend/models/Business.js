const mongoose = require('mongoose')

const founderSchema = new mongoose.Schema({
  name:        { type: String, trim: true },
  email:       { type: String, trim: true, lowercase: true },
  mobile:      { type: String, trim: true },
  designation: { type: String, trim: true },
  sharePercent: { type: Number, min: 0, max: 100 },
})

const businessSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    businessName: {
      type:  String,
      trim:  true,
    },
    businessActivity: {
      type:  String,
      trim:  true,
    },
    industry: {
      type: String,
      enum: [
        'Technology & IT',
        'E-commerce',
        'Manufacturing',
        'Healthcare',
        'Education',
        'Finance & Fintech',
        'Real Estate',
        'Food & Beverage',
        'Retail',
        'Consulting & Services',
        'Media & Entertainment',
        'Agriculture',
        'Logistics & Transportation',
        'Other',
      ],
    },
    location: {
      state:   { type: String, trim: true },
      city:    { type: String, trim: true },
      pincode: { type: String, trim: true },
    },
    numberOfFounders: { type: Number, min: 1 },
    founders:         [founderSchema],

    businessStructure: {
      type: String,
      enum: [
        'Private Limited Company',
        'Limited Liability Partnership',
        'One Person Company',
        'Partnership Firm',
        'Sole Proprietorship',
        'Not Sure',
      ],
    },

    estimatedInvestment: {
      type: String,
      enum: [
        'Under ₹1 Lakh',
        '₹1–5 Lakhs',
        '₹5–25 Lakhs',
        '₹25 Lakhs – ₹1 Crore',
        'Above ₹1 Crore',
      ],
    },

    businessObjectives: { type: String, trim: true },
    additionalNotes:    { type: String, trim: true },

    // Tracks form completion
    isComplete: { type: Boolean, default: false },

    // Set by AI analysis
    aiAnalysis: {
      recommendedStructure: { type: String },
      reasons:              [String],
      analysisDate:         { type: Date },
    },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Business', businessSchema)
