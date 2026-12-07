const path       = require('path')
const fs         = require('fs')
const multer     = require('multer')
const Document   = require('../models/Document')
const Application= require('../models/Application')
const { notify } = require('../services/notificationService')

// ─── Multer storage config ────────────────────────────────────────────────────

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename:    (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`
    cb(null, `${unique}${path.extname(file.originalname)}`)
  },
})

const fileFilter = (req, file, cb) => {
  const allowed = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
  if (allowed.includes(file.mimetype)) cb(null, true)
  else cb(new Error('Only PDF, JPG, JPEG, and PNG files are allowed.'), false)
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
})

exports.upload = upload

// ─── POST /api/documents/upload ──────────────────────────────────────────────

exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' })
    }

    const { applicationId, documentType } = req.body
    if (!documentType) {
      return res.status(400).json({ success: false, message: 'documentType is required.' })
    }

    // Try to extract text from PDF
    let extractedText = ''
    if (req.file.mimetype === 'application/pdf') {
      try {
        const pdfParse = require('pdf-parse')
        const fileBuffer = fs.readFileSync(req.file.path)
        const data = await pdfParse(fileBuffer)
        extractedText = data.text || ''
      } catch (pdfErr) {
        console.warn('[Document] PDF parse warning:', pdfErr.message)
      }
    }

    const document = await Document.create({
      userId:        req.user._id,
      applicationId: applicationId || null,
      documentType,
      originalName:  req.file.originalname,
      fileLocation:  req.file.filename,
      mimeType:      req.file.mimetype,
      sizeBytes:     req.file.size,
      extractedText,
      validationStatus: 'pending',
    })

    // Update application status if linked
    if (applicationId) {
      const application = await Application.findOne({
        _id: applicationId, userId: req.user._id,
      })
      if (application && application.currentStatus === 'Documents Pending') {
        application.currentStatus = 'Documents Uploaded'
        application.statusHistory.push({
          status:    'Documents Uploaded',
          updatedBy: req.user._id,
          comment:   `Document uploaded: ${documentType}`,
        })
        await application.save()
      }
    }

    res.status(201).json({ success: true, document })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/documents/:applicationId ───────────────────────────────────────

exports.getByApplication = async (req, res, next) => {
  try {
    const filter = { userId: req.user._id }
    if (req.params.applicationId !== 'all') {
      filter.applicationId = req.params.applicationId
    }
    const documents = await Document.find(filter).sort({ createdAt: -1 })
    res.json({ success: true, documents })
  } catch (err) {
    next(err)
  }
}

// ─── POST /api/documents/validate ────────────────────────────────────────────
// Basic validation: checks extracted text against user's registered name

exports.validate = async (req, res, next) => {
  try {
    const { documentId } = req.body
    if (!documentId) {
      return res.status(400).json({ success: false, message: 'documentId is required.' })
    }

    const document = await Document.findOne({ _id: documentId, userId: req.user._id })
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' })
    }

    const results = []
    const userName = req.user.name?.toLowerCase() || ''
    const text     = document.extractedText?.toLowerCase() || ''

    // Rule 1: Check file size
    if (document.sizeBytes > 5 * 1024 * 1024) {
      results.push({ field: 'File Size', status: 'error', message: 'File exceeds 5 MB limit.' })
    } else {
      results.push({ field: 'File Size', status: 'ok', message: 'File size is within limit.' })
    }

    // Rule 2: Name consistency (PDF only)
    if (document.mimeType === 'application/pdf' && text) {
      const firstName = userName.split(' ')[0]
      if (firstName && !text.includes(firstName)) {
        results.push({
          field:   'Name Consistency',
          status:  'warning',
          message: `Registered name "${req.user.name}" was not found in the document. Please verify the document belongs to you.`,
        })
      } else {
        results.push({ field: 'Name Consistency', status: 'ok', message: 'Name appears consistent with registration.' })
      }

      // Rule 3: Check for dates
      const datePattern = /\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/
      if (!datePattern.test(text)) {
        results.push({ field: 'Date Fields', status: 'warning', message: 'No date fields detected in the document.' })
      } else {
        results.push({ field: 'Date Fields', status: 'ok', message: 'Date fields found.' })
      }
    }

    // Rule 4: Empty / corrupt PDF
    if (document.mimeType === 'application/pdf' && !text.trim()) {
      results.push({
        field:   'Text Content',
        status:  'warning',
        message: 'No text could be extracted. The PDF may be scanned or image-based.',
      })
    }

    const hasError   = results.some((r) => r.status === 'error')
    const hasWarning = results.some((r) => r.status === 'warning')
    const overallStatus = hasError ? 'failed' : hasWarning ? 'warning' : 'passed'

    document.validationStatus  = overallStatus
    document.validationResults = results
    await document.save()

    res.json({ success: true, validationStatus: overallStatus, results, document })
  } catch (err) {
    next(err)
  }
}

// ─── POST /api/documents/generate ────────────────────────────────────────────
// Generates a simple text-based draft document (PDF via pdfkit)

exports.generate = async (req, res, next) => {
  try {
    const { documentType, applicationId } = req.body
    if (!documentType) {
      return res.status(400).json({ success: false, message: 'documentType is required.' })
    }

    // Get business profile for the user
    const Business = require('../models/Business')
    const business = await Business.findOne({ userId: req.user._id })

    const PDFDocument = require('pdfkit')
    const fileName    = `generated-${Date.now()}.pdf`
    const filePath    = path.join(UPLOAD_DIR, fileName)
    const doc         = new PDFDocument({ margin: 50 })
    const writeStream = fs.createWriteStream(filePath)

    doc.pipe(writeStream)

    // ── Header ──
    doc.fontSize(10).fillColor('#666').text('⚠ DRAFT DOCUMENT — FOR REVIEW PURPOSES ONLY', { align: 'center' })
    doc.text('This document has been auto-generated and must be reviewed by a qualified professional before use.', { align: 'center' })
    doc.moveDown()
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke('#999')
    doc.moveDown()

    // ── Title ──
    doc.fontSize(18).fillColor('#1e3a8a').text(documentType, { align: 'center' })
    doc.moveDown(0.5)
    doc.fontSize(11).fillColor('#333').text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, { align: 'center' })
    doc.moveDown(1.5)

    // ── Content by type ──
    const addField = (label, value) => {
      doc.fontSize(10).fillColor('#555').text(`${label}:`, { continued: true })
      doc.fillColor('#111').text(` ${value || '________________'}`)
    }

    if (documentType === 'Company Incorporation Sheet' || documentType === 'Founder Information Sheet') {
      doc.fontSize(13).fillColor('#1e3a8a').text('Company Details', { underline: true })
      doc.moveDown(0.5)
      addField('Proposed Company Name',   business?.businessName)
      addField('Type of Company',         business?.businessStructure)
      addField('Principal Business Activity', business?.businessActivity)
      addField('Industry',                business?.industry)
      addField('State of Registration',   business?.location?.state)
      addField('City',                    business?.location?.city)
      addField('Estimated Investment',    business?.estimatedInvestment)
      doc.moveDown()

      if (business?.founders?.length) {
        doc.fontSize(13).fillColor('#1e3a8a').text('Director / Founder Details', { underline: true })
        doc.moveDown(0.5)
        business.founders.forEach((f, i) => {
          doc.fontSize(11).fillColor('#333').text(`Director ${i + 1}:`)
          addField('  Full Name',      f.name)
          addField('  Email',          f.email)
          addField('  Mobile',         f.mobile)
          addField('  Designation',    f.designation)
          addField('  Share (%)',       f.sharePercent?.toString())
          doc.moveDown(0.5)
        })
      }
    } else if (documentType === 'Business Declaration') {
      doc.fontSize(12).fillColor('#333').text(
        `I / We, the undersigned, hereby declare that the information provided in this application for registration of ${business?.businessName || '________________'} as a ${business?.businessStructure || '________________'} is true and correct to the best of my / our knowledge and belief.`,
        { align: 'justify' }
      )
      doc.moveDown(2)
      addField('Full Name of Applicant', req.user.name)
      addField('Date',                   new Date().toLocaleDateString('en-IN'))
      doc.moveDown(2)
      doc.text('Signature: ________________________')
    } else {
      // Generic template
      doc.fontSize(12).fillColor('#333').text(`This is a draft ${documentType} for ${business?.businessName || '[Business Name]'}.`, { align: 'justify' })
      doc.moveDown()
      doc.text('Please have this document reviewed and completed by a qualified legal professional before submission to any regulatory authority.', { align: 'justify' })
    }

    // ── Footer ──
    doc.moveDown(2)
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke('#ccc')
    doc.moveDown(0.5)
    doc.fontSize(8).fillColor('#999').text(
      'Generated by RegAI — Autonomous Company Registration Agent | DRAFT — Not for official submission',
      { align: 'center' }
    )

    doc.end()

    await new Promise((resolve, reject) => {
      writeStream.on('finish', resolve)
      writeStream.on('error',  reject)
    })

    // Save to DB
    const stat = fs.statSync(filePath)
    const docRecord = await Document.create({
      userId:           req.user._id,
      applicationId:    applicationId || null,
      documentType,
      originalName:     `${documentType}.pdf`,
      fileLocation:     fileName,
      mimeType:         'application/pdf',
      sizeBytes:        stat.size,
      isGenerated:      true,
      validationStatus: 'passed',
    })

    res.json({ success: true, document: docRecord, downloadUrl: `/uploads/${fileName}` })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/documents/download/:id ─────────────────────────────────────────

exports.download = async (req, res, next) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, userId: req.user._id })
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' })
    }
    const filePath = path.join(UPLOAD_DIR, document.fileLocation)
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'File not found on server.' })
    }
    res.download(filePath, document.originalName)
  } catch (err) {
    next(err)
  }
}
