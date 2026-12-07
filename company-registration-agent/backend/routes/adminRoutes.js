const express      = require('express')
const router       = express.Router()
const protect      = require('../middleware/authMiddleware')
const requireRole  = require('../middleware/roleMiddleware')
const ctrl         = require('../controllers/adminController')

const adminOnly = [protect, requireRole('admin')]

router.get( '/dashboard',              ...adminOnly, ctrl.getDashboard)
router.get( '/applications',           ...adminOnly, ctrl.getApplications)
router.get( '/applications/:id',       ...adminOnly, ctrl.getApplicationById)
router.put( '/applications/:id/review',...adminOnly, ctrl.reviewApplication)
router.get( '/users',                  ...adminOnly, ctrl.getUsers)

module.exports = router
