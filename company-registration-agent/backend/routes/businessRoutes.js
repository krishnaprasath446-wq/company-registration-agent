const express = require('express')
const router  = express.Router()
const protect = require('../middleware/authMiddleware')
const ctrl    = require('../controllers/businessController')

router.post('/',    protect, ctrl.createOrUpdate)
router.get('/',     protect, ctrl.getMyBusiness)
router.get('/:id',  protect, ctrl.getById)
router.put('/:id',  protect, ctrl.update)

module.exports = router
