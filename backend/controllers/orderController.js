const Order = require('../models/Order');

// @desc    Place an order
// @route   POST /api/orders
// @access  Private (Authorized Buyer only)
exports.placeOrder = async (req, res, next) => {
  try {
    const { items } = req.body; // Array of { product: ObjectId, quantity: number }

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select items to place an order' });
    }

    // Double check authorization on backend level
    if (!req.user.isAuthorizedBuyer) {
      return res.status(403).json({
        success: false,
        message: 'Order placing denied. You must be an Approved Authorized Buyer.'
      });
    }

    const order = await Order.create({
      user: req.user.id,
      items
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's orders
// @route   GET /api/orders/my-orders
// @access  Private (Authorized Buyer only)
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product', 'name code images')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
exports.getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email mobile organizationName city buyerCode')
      .populate('items.product', 'name code')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single order details
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email mobile organizationName city buyerCode')
      .populate('items.product', 'name code images description specifications');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Access check: must be owner or admin
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const allowedStatuses = ['Pending', 'Approved', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid status update' });
    }

    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status;
    if (adminNotes !== undefined) {
      order.adminNotes = adminNotes;
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status} successfully`,
      data: order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
