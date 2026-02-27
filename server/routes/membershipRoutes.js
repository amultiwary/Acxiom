const express = require('express');
const router = express.Router();
const {
  addMembership,
  getMembership,
  getAllMemberships,
  updateMembership,
} = require('../controllers/membershipController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

router.use(protect, adminOnly);

router.get('/', getAllMemberships);
router.post('/add', addMembership);
router.get('/:membershipNumber', getMembership);
router.put('/:membershipNumber', updateMembership);

module.exports = router;
