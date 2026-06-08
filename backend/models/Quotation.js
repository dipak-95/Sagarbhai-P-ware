const mongoose = require('mongoose');

const QuotationItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  unitPrice: {
    type: Number,
    required: true,
    min: [0, 'Unit price cannot be negative']
  },
  lineTotal: {
    type: Number,
    required: true
  }
});

const QuotationSchema = new mongoose.Schema({
  inquiry: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Inquiry',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [QuotationItemSchema],
  totalAmount: {
    type: Number,
    required: true
  },
  termsAndConditions: {
    type: String,
    default: ''
  },
  pdfPath: {
    type: String,
    required: true
  },
  categoryGroup: {
    type: String,
    enum: ['Sanitary', 'Others'],
    default: 'Others'
  },
  status: {
    type: String,
    enum: ['sent', 'accepted', 'rejected'],
    default: 'sent'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Quotation', QuotationSchema);
