const express = require('express');
const { placeOrder, getMyOrders, getOrders, getOrderById, updateOrderStatus } = require('../controllers/orderController');
const { protect, authorize, authorizedBuyerOnly } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', authorizedBuyerOnly, placeOrder);
router.get('/my-orders', authorizedBuyerOnly, getMyOrders);
router.get('/:id', getOrderById);

// Admin only
router.get('/', authorize('admin'), getOrders);
router.put('/:id/status', authorize('admin'), updateOrderStatus);

module.exports = router;
