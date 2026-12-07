const mongoose = require('mongoose')

const requirementSchema = new mongoose.Schema({
  title:       String,
  description: String,
  mandatory:   { type: Boolean, default: true },
}, { _id: false })

const registrationRulesSchema = new mongoose.Schema(
  {
    registrationType: {
      type:   String,
      unique: true,
      enum: [
        'Private Limited Company',
        'Limited Liability Partnership',
        'One Person Company',
        'Partnership Firm',
        'Sole Proprietorship',
      ],
    },
    minFounders:  { type: Number },
    maxFounders:  { type: Number },
    requirements: [requirementSchema],
    documentChecklist: [String],
    governingAct:      String,
    registrationForm:  String,
    officialSource:    String,
    lastVerifiedAt:    { type: Date },
    notes:             String,
  },
  { timestamps: true }
)

module.exports = mongoose.model('RegistrationRules', registrationRulesSchema)
