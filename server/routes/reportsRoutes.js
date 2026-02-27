const express = require('express');
const router = express.Router();
const { getMembershipReport, getTransactionReport } = require('../controllers/reportsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/memberships', getMembershipReport);
router.get('/transactions', getTransactionReport);

module.exports = router;
