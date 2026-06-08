const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Enable CORS
app.use(cors());

// Body parser
app.use(express.json());

// Set static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const buyerRequestRoutes = require('./routes/buyerRequests');
const catalogRoutes = require('./routes/catalog');
const inquiryRoutes = require('./routes/inquiries');
const quotationRoutes = require('./routes/quotations');
const orderRoutes = require('./routes/orders');

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/buyer-requests', buyerRequestRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/orders', orderRoutes);

// --- Admin Statistics Endpoint ---
const User = require('./models/User');
const Product = require('./models/Product');
const Category = require('./models/Category');
const SubCategory = require('./models/SubCategory');
const Inquiry = require('./models/Inquiry');
const Quotation = require('./models/Quotation');
const Order = require('./models/Order');
const { protect, authorize } = require('./middleware/auth');

app.get('/api/admin/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [
      totalUsers,
      authorizedBuyers,
      totalProducts,
      categories,
      subCategories,
      inquiries,
      quotations,
      orders
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'customer', isAuthorizedBuyer: true }),
      Product.countDocuments(),
      Category.countDocuments(),
      SubCategory.countDocuments(),
      Inquiry.countDocuments(),
      Quotation.countDocuments(),
      Order.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        authorizedBuyers,
        totalProducts,
        categories,
        subCategories,
        inquiries,
        quotations,
        orders
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Root Route
app.get('/', (req, res) => {
  res.send('B2B Inquiry and Quotation API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Server Error'
  });
});

// Auto-seed Administrator Account
const seedAdmin = async () => {
  try {
    const adminEmail = 'admin@nexus.com';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      await User.create({
        name: 'System Administrator',
        email: adminEmail,
        mobile: '0000000000',
        organizationName: 'Nexus B2B Solutions Ltd',
        city: 'HQ Office',
        password: 'adminpassword123', // Will be hashed in user schema save hook
        role: 'admin'
      });
      console.log('--- Admin account seeded: admin@nexus.com / adminpassword123 ---');
    }
  } catch (error) {
    console.error('Error seeding admin user:', error.message);
  }
};
// Run seeding after short timeout to let database connect
setTimeout(seedAdmin, 5000);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
