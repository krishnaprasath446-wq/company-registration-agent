const express = require('express')
const router  = express.Router()
const protect = require('../middleware/authMiddleware')
const ctrl    = require('../controllers/documentController')

// File upload middleware
const uploadMiddleware = ctrl.upload.single('file')

const handleUpload = (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message })
    }
    next()
  })
}

router.post('/upload',          protect, handleUpload, ctrl.uploadDocument)
router.get( '/:applicationId',  protect, ctrl.getByApplication)
router.post('/validate',        protect, ctrl.validate)
router.post('/generate',        protect, ctrl.generate)
router.get( '/download/:id',    protect, ctrl.download)

module.exports = router
