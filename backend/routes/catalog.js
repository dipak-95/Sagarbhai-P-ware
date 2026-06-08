const express = require('express');
const {
  getCategories, createCategory, updateCategory, deleteCategory,
  getSubCategories, createSubCategory, updateSubCategory, deleteSubCategory,
  getProducts, getProductById, createProduct, updateProduct, deleteProduct
} = require('../controllers/catalogController');

const { protect, authorize } = require('../middleware/auth');
const { uploadProductFiles } = require('../middleware/upload');

const router = express.Router();

// --- Public Endpoints ---
router.get('/categories', getCategories);
router.get('/subcategories', getSubCategories);
router.get('/products', getProducts);
router.get('/products/:id', getProductById);

// --- Admin Protected Endpoints ---
router.post('/categories', protect, authorize('admin'), createCategory);
router.put('/categories/:id', protect, authorize('admin'), updateCategory);
router.delete('/categories/:id', protect, authorize('admin'), deleteCategory);

router.post('/subcategories', protect, authorize('admin'), createSubCategory);
router.put('/subcategories/:id', protect, authorize('admin'), updateSubCategory);
router.delete('/subcategories/:id', protect, authorize('admin'), deleteSubCategory);

router.post('/products', protect, authorize('admin'), uploadProductFiles, createProduct);
router.put('/products/:id', protect, authorize('admin'), uploadProductFiles, updateProduct);
router.delete('/products/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;
