const express = require('express');
const router = express.Router();
const { getTransactions, getTransaction } = require('../controllers/transactionsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getTransactions);
router.get('/:id', getTransaction);

module.exports = router;
