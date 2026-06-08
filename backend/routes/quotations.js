const express = require('express');
const { generateQuotation, getMyQuotations, getQuotations, getQuotationById } = require('../controllers/quotationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/my-quotations', getMyQuotations);
router.get('/:id', getQuotationById);

// Admin only
router.post('/', authorize('admin'), generateQuotation);
router.get('/', authorize('admin'), getQuotations);

module.exports = router;
