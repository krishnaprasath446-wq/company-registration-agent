const express = require('express')
const router  = express.Router()
const protect = require('../middleware/authMiddleware')
const ctrl    = require('../controllers/applicationController')

router.post('/',              protect, ctrl.create)
router.get('/',               protect, ctrl.getAll)
router.get('/:id',            protect, ctrl.getById)
router.put('/:id/status',     protect, ctrl.updateStatus)

module.exports = router
