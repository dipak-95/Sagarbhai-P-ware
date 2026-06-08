const Quotation = require('../models/Quotation');
const Inquiry = require('../models/Inquiry');
const User = require('../models/User');
const Product = require('../models/Product');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Helper function to generate PDF
const generatePDFFile = async (quotation, customerUser, itemsDetails, filePath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });

      // Pipe to file write stream
      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      // --- Header (Company Details) ---
      doc
        .fillColor('#1e1b4b') // Deep Indigo
        .fontSize(20)
        .text('NEXUS B2B SOLUTIONS', 50, 45)
        .fontSize(10)
        .fillColor('#475569') // Slate grey
        .text('102, Business Hub, Corporate Road, Suite A', 50, 70)
        .text('Phone: +91 98765 43210 | Email: quotes@nexusb2b.com', 50, 85)
        .text('GSTIN: 24AAACN2121N1Z5', 50, 100);

      // --- Quotation Title & Meta Info ---
      doc
        .fillColor('#1e1b4b')
        .fontSize(18)
        .text('QUOTATION', 400, 45, { align: 'right' })
        .fontSize(10)
        .fillColor('#475569')
        .text(`Quote No: QT-${quotation._id.toString().substring(18).toUpperCase()}`, 400, 70, { align: 'right' })
        .text(`Date: ${new Date(quotation.createdAt).toLocaleDateString()}`, 400, 85, { align: 'right' })
        .text(`Inquiry Ref: INQ-${quotation.inquiry.toString().substring(18).toUpperCase()}`, 400, 100, { align: 'right' })
        .text(`Category Group: ${quotation.categoryGroup || 'General'}`, 400, 115, { align: 'right' });

      // Draw a line under header
      doc
        .moveTo(50, 135)
        .lineTo(550, 135)
        .strokeColor('#cbd5e1')
        .lineWidth(1)
        .stroke();

      // --- Customer Details (Bill To) ---
      doc
        .fillColor('#1e1b4b')
        .fontSize(12)
        .text('PREPARED FOR:', 50, 155)
        .fontSize(11)
        .fillColor('#0f172a') // Slate dark
        .text(customerUser.name, 50, 175)
        .fontSize(10)
        .fillColor('#475569')
        .text(`Company: ${customerUser.organizationName}`, 50, 190)
        .text(`Mobile: ${customerUser.mobile}`, 50, 205)
        .text(`Location: ${customerUser.city}`, 50, 220);

      if (customerUser.buyerCode) {
        doc
          .fillColor('#059669') // Emerald Green
          .fontSize(10)
          .text(`Authorized Buyer Code: ${customerUser.buyerCode}`, 50, 235);
      }

      // Draw line before table
      doc
        .moveTo(50, 255)
        .lineTo(550, 255)
        .strokeColor('#e2e8f0')
        .lineWidth(1)
        .stroke();

      // --- Product Table Header ---
      let currentY = 275;
      doc
        .fillColor('#1e1b4b')
        .fontSize(10)
        .text('SR.', 50, currentY)
        .text('PRODUCT DETAILS', 90, currentY)
        .text('QTY', 330, currentY, { width: 50, align: 'right' })
        .text('UNIT PRICE', 390, currentY, { width: 70, align: 'right' })
        .text('TOTAL', 480, currentY, { width: 70, align: 'right' });

      doc
        .moveTo(50, currentY + 15)
        .lineTo(550, currentY + 15)
        .strokeColor('#94a3b8')
        .lineWidth(1.5)
        .stroke();

      currentY += 25;

      // --- Table Body ---
      itemsDetails.forEach((item, index) => {
        // Prevent layout overflow - start a new page if too low
        if (currentY > 650) {
          doc.addPage();
          currentY = 50;
          // Redraw table headers on new page
          doc
            .fillColor('#1e1b4b')
            .fontSize(10)
            .text('SR.', 50, currentY)
            .text('PRODUCT DETAILS', 90, currentY)
            .text('QTY', 330, currentY, { width: 50, align: 'right' })
            .text('UNIT PRICE', 390, currentY, { width: 70, align: 'right' })
            .text('TOTAL', 480, currentY, { width: 70, align: 'right' });
          doc
            .moveTo(50, currentY + 15)
            .lineTo(550, currentY + 15)
            .strokeColor('#94a3b8')
            .lineWidth(1.5)
            .stroke();
          currentY += 25;
        }

        doc
          .fillColor('#334155')
          .fontSize(9)
          .text(String(index + 1), 50, currentY)
          .fillColor('#0f172a')
          .text(item.productName, 90, currentY, { width: 230 })
          .fontSize(8)
          .fillColor('#64748b')
          .text(`Code: ${item.productCode}`, 90, currentY + 12)
          .fontSize(9)
          .fillColor('#334155')
          .text(String(item.quantity), 330, currentY, { width: 50, align: 'right' })
          .text(`Rs. ${item.unitPrice.toFixed(2)}`, 390, currentY, { width: 70, align: 'right' })
          .text(`Rs. ${item.lineTotal.toFixed(2)}`, 480, currentY, { width: 70, align: 'right' });

        doc
          .moveTo(50, currentY + 28)
          .lineTo(550, currentY + 28)
          .strokeColor('#f1f5f9')
          .lineWidth(1)
          .stroke();

        currentY += 35;
      });

      // --- Total Amount block ---
      if (currentY > 650) {
        doc.addPage();
        currentY = 50;
      }

      currentY += 10;
      doc
        .fillColor('#1e1b4b')
        .fontSize(11)
        .text('GRAND TOTAL:', 350, currentY)
        .fontSize(12)
        .fillColor('#0f172a')
        .text(`Rs. ${quotation.totalAmount.toFixed(2)}`, 450, currentY, { width: 100, align: 'right' });

      doc
        .moveTo(350, currentY + 18)
        .lineTo(550, currentY + 18)
        .strokeColor('#cbd5e1')
        .lineWidth(1.5)
        .stroke();

      currentY += 35;

      // --- Terms & Conditions ---
      if (quotation.termsAndConditions) {
        doc
          .fillColor('#1e1b4b')
          .fontSize(10)
          .text('TERMS AND CONDITIONS:', 50, currentY)
          .fontSize(8.5)
          .fillColor('#475569')
          .text(quotation.termsAndConditions, 50, currentY + 18, { width: 450, align: 'justify', lineGap: 3 });
      }

      // --- Signatures ---
      const signatureY = doc.page.height - 120;
      doc
        .moveTo(50, signatureY)
        .lineTo(200, signatureY)
        .strokeColor('#94a3b8')
        .lineWidth(1)
        .stroke();

      doc
        .moveTo(400, signatureY)
        .lineTo(550, signatureY)
        .strokeColor('#94a3b8')
        .lineWidth(1)
        .stroke();

      doc
        .fontSize(8.5)
        .fillColor('#64748b')
        .text('Customer Signature', 50, signatureY + 8, { width: 150, align: 'center' })
        .text('Authorized Signatory', 400, signatureY + 8, { width: 150, align: 'center' })
        .fontSize(8)
        .text('Nexus B2B Solutions Private Limited', 400, signatureY + 22, { width: 150, align: 'center' });

      // Finalize the PDF document
      doc.end();

      writeStream.on('finish', () => {
        resolve();
      });

      writeStream.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
};

// @desc    Generate a quotation from an inquiry (Admin only)
// @route   POST /api/quotations
// @access  Private/Admin
exports.generateQuotation = async (req, res, next) => {
  try {
    const { inquiryId, items, termsAndConditions } = req.body; // items: array of { product: ObjectId, quantity: number, unitPrice: number }

    if (!inquiryId || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide inquiryId and item prices' });
    }

    const inquiry = await Inquiry.findById(inquiryId).populate('user');
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    // Process pricing and group by category
    const isSanitaryCategory = (categoryName) => {
      if (!categoryName) return false;
      const lower = categoryName.toLowerCase().trim();
      return lower.includes('sanitary') || lower.includes('saintary');
    };

    const sanitaryPricedItems = [];
    const otherPricedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product).populate('category');
      if (!product) {
        return res.status(404).json({ success: false, message: `Product not found with id ${item.product}` });
      }

      const lineTotal = item.quantity * item.unitPrice;

      const itemWithTotal = {
        product: item.product,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal
      };

      const itemDetailForPDF = {
        productName: product.name,
        productCode: product.code,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal
      };

      if (product.category && isSanitaryCategory(product.category.name)) {
        sanitaryPricedItems.push({ itemWithTotal, itemDetailForPDF });
      } else {
        otherPricedItems.push({ itemWithTotal, itemDetailForPDF });
      }
    }

    const createdQuotations = [];

    const helperCreateQuote = async (groupedItems, groupName) => {
      const itemsWithTotals = groupedItems.map(g => g.itemWithTotal);
      const itemsDetailsForPDF = groupedItems.map(g => g.itemDetailForPDF);
      const totalAmount = itemsWithTotals.reduce((acc, it) => acc + it.lineTotal, 0);

      const qid = new mongoose.Types.ObjectId();
      const pdfFilename = `quotation-${qid}.pdf`;
      const pdfRelativePath = `/uploads/quotations/${pdfFilename}`;
      const pdfAbsolutePath = path.join(__dirname, '..', 'uploads', 'quotations', pdfFilename);

      const quotation = new Quotation({
        _id: qid,
        inquiry: inquiryId,
        user: inquiry.user._id,
        items: itemsWithTotals,
        totalAmount,
        termsAndConditions: termsAndConditions || '1. Validity: This quotation is valid for 30 days from the date of issue.\n2. Delivery: Expected delivery within 7-10 working days after confirmation.\n3. Payment: 50% advance along with purchase order, balance upon delivery.',
        pdfPath: pdfRelativePath,
        categoryGroup: groupName
      });

      // Generate PDF File
      await generatePDFFile(quotation, inquiry.user, itemsDetailsForPDF, pdfAbsolutePath);

      // Save quotation in database
      await quotation.save();
      createdQuotations.push(quotation);
    };

    if (sanitaryPricedItems.length > 0) {
      await helperCreateQuote(sanitaryPricedItems, 'Sanitary');
    }

    if (otherPricedItems.length > 0) {
      await helperCreateQuote(otherPricedItems, 'Others');
    }

    // Update Inquiry status to 'quoted'
    inquiry.status = 'quoted';
    await inquiry.save();

    res.status(201).json({
      success: true,
      message: 'Quotation generated successfully',
      data: createdQuotations[0],
      quotations: createdQuotations,
      count: createdQuotations.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's quotations
// @route   GET /api/quotations/my-quotations
// @access  Private
exports.getMyQuotations = async (req, res, next) => {
  try {
    const quotations = await Quotation.find({ user: req.user.id })
      .populate('items.product', 'name code images')
      .populate('inquiry')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: quotations.length, data: quotations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all quotations (Admin only)
// @route   GET /api/quotations
// @access  Private/Admin
exports.getQuotations = async (req, res, next) => {
  try {
    const quotations = await Quotation.find()
      .populate('user', 'name email mobile organizationName city buyerCode')
      .populate('items.product', 'name code')
      .populate('inquiry')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: quotations.length, data: quotations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single quotation details
// @route   GET /api/quotations/:id
// @access  Private
exports.getQuotationById = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id)
      .populate('user', 'name email mobile organizationName city buyerCode')
      .populate('items.product', 'name code images description specifications');

    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found' });
    }

    // Access check: must be owner or admin
    if (quotation.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this quotation' });
    }

    res.status(200).json({ success: true, data: quotation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Import mongoose here to use inside file name creation
const mongoose = require('mongoose');
