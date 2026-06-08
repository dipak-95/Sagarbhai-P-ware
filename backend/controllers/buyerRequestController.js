const BuyerRequest = require('../models/BuyerRequest');
const User = require('../models/User');

// Helper to generate a unique buyer code
const generateUniqueBuyerCode = async (name, mobile) => {
  // Sanitize name: remove spaces/special chars, uppercase, take first 3 letters
  let namePart = name.replace(/[^A-Za-z]/g, '').toUpperCase();
  namePart = namePart.substring(0, 3);
  if (namePart.length < 3) {
    namePart = (namePart + 'XXX').substring(0, 3); // Pad if too short
  }

  // Sanitize mobile: extract digits only, take first 5 digits
  let mobilePart = mobile.replace(/[^0-9]/g, '');
  mobilePart = mobilePart.substring(0, 5);
  if (mobilePart.length < 5) {
    mobilePart = (mobilePart + '00000').substring(0, 5); // Pad if too short
  }

  const baseCode = `${namePart}-${mobilePart}`;
  let finalCode = baseCode;
  let collisionCounter = 1;

  // Ensure uniqueness in database
  while (true) {
    const existing = await User.findOne({ buyerCode: finalCode });
    if (!existing) {
      break;
    }
    collisionCounter++;
    finalCode = `${baseCode}-${collisionCounter}`;
  }

  return finalCode;
};

// @desc    Submit Authorized Buyer request
// @route   POST /api/buyer-requests
// @access  Private
exports.submitBuyerRequest = async (req, res, next) => {
  try {
    // Check if user is already an authorized buyer
    if (req.user.isAuthorizedBuyer) {
      return res.status(400).json({ success: false, message: 'You are already an Authorized Buyer' });
    }

    // Check if there's a pending request
    const existingRequest = await BuyerRequest.findOne({
      user: req.user.id,
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).json({ success: false, message: 'You already have a pending Authorized Buyer request' });
    }

    const request = await BuyerRequest.create({
      user: req.user.id
    });

    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's own buyer request status
// @route   GET /api/buyer-requests/my-status
// @access  Private
exports.getMyRequestStatus = async (req, res, next) => {
  try {
    const request = await BuyerRequest.findOne({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all buyer requests (Admin only)
// @route   GET /api/buyer-requests
// @access  Private/Admin
exports.getBuyerRequests = async (req, res, next) => {
  try {
    const requests = await BuyerRequest.find()
      .populate('user', 'name email mobile organizationName city isAuthorizedBuyer buyerCode')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve buyer request (Admin only)
// @route   PUT /api/buyer-requests/:id/approve
// @access  Private/Admin
exports.approveBuyerRequest = async (req, res, next) => {
  try {
    const request = await BuyerRequest.findById(req.params.id).populate('user');

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Request is already ${request.status}` });
    }

    // Generate unique buyer code
    const buyerCode = await generateUniqueBuyerCode(request.user.name, request.user.mobile);

    // Update user properties
    await User.findByIdAndUpdate(request.user._id, {
      isAuthorizedBuyer: true,
      buyerCode: buyerCode
    });

    // Update request status
    request.status = 'approved';
    request.adminNotes = req.body.adminNotes || 'Approved by administrator';
    await request.save();

    res.status(200).json({
      success: true,
      message: 'Buyer request approved successfully',
      buyerCode,
      data: request
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reject buyer request (Admin only)
// @route   PUT /api/buyer-requests/:id/reject
// @access  Private/Admin
exports.rejectBuyerRequest = async (req, res, next) => {
  try {
    const request = await BuyerRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Request is already ${request.status}` });
    }

    // Update request status
    request.status = 'rejected';
    request.adminNotes = req.body.adminNotes || 'Rejected by administrator';
    await request.save();

    res.status(200).json({
      success: true,
      message: 'Buyer request rejected successfully',
      data: request
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
