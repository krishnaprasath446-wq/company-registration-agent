const express = require('express')
const router  = express.Router()
const protect = require('../middleware/authMiddleware')
const ctrl    = require('../controllers/aiController')

router.post('/chat',              protect, ctrl.chat)
router.post('/analyze-business',  protect, ctrl.analyzeBusiness)
router.post('/generate-checklist',protect, ctrl.generateChecklist)

module.exports = router
