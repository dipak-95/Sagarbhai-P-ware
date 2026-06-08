const Inquiry = require('../models/Inquiry');

// @desc    Submit an inquiry
// @route   POST /api/inquiries
// @access  Private
exports.submitInquiry = async (req, res, next) => {
  try {
    const { items } = req.body; // Array of { product: ObjectId, quantity: number }

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select at least one product for inquiry' });
    }

    // Freeze copy of customer details at time of inquiry
    const customerDetails = {
      name: req.user.name,
      mobile: req.user.mobile,
      organizationName: req.user.organizationName,
      city: req.user.city
    };

    const inq = await Inquiry.create({
      user: req.user.id,
      customerDetails,
      items
    });

    res.status(201).json({
      success: true,
      data: inq,
      count: 1
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's inquiries
// @route   GET /api/inquiries/my-inquiries
// @access  Private
exports.getMyInquiries = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find({ user: req.user.id })
      .populate('items.product', 'name code images')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: inquiries.length, data: inquiries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all inquiries (Admin only)
// @route   GET /api/inquiries
// @access  Private/Admin
exports.getInquiries = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    const inquiries = await Inquiry.find(query)
      .populate('user', 'name email mobile organizationName city')
      .populate('items.product', 'name code')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: inquiries.length, data: inquiries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single inquiry details
// @route   GET /api/inquiries/:id
// @access  Private
exports.getInquiryById = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('user', 'name email mobile organizationName city')
      .populate('items.product', 'name code images specifications description');

    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    // Check if user is owner or admin
    if (inquiry.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this inquiry' });
    }

    res.status(200).json({ success: true, data: inquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
