const express = require('express');
const {
  submitBuyerRequest,
  getMyRequestStatus,
  getBuyerRequests,
  approveBuyerRequest,
  rejectBuyerRequest
} = require('../controllers/buyerRequestController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', submitBuyerRequest);
router.get('/my-status', getMyRequestStatus);

// Admin-only endpoints
router.get('/', authorize('admin'), getBuyerRequests);
router.put('/:id/approve', authorize('admin'), approveBuyerRequest);
router.put('/:id/reject', authorize('admin'), rejectBuyerRequest);

module.exports = router;
