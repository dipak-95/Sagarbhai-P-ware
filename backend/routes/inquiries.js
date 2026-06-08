const express = require('express');
const { submitInquiry, getMyInquiries, getInquiries, getInquiryById } = require('../controllers/inquiryController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', submitInquiry);
router.get('/my-inquiries', getMyInquiries);
router.get('/:id', getInquiryById);

// Admin only
router.get('/', authorize('admin'), getInquiries);

module.exports = router;
