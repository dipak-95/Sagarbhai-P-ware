const Category = require('../models/Category');
const SubCategory = require('../models/SubCategory');
const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');

// --- CATEGORIES ---

// @desc    Get all categories
// @route   GET /api/catalog/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a category
// @route   POST /api/catalog/categories
// @access  Private/Admin
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const existing = await Category.findOne({ name });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    const category = await Category.create({ name, description });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a category
// @route   PUT /api/catalog/categories/:id
// @access  Private/Admin
exports.updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    let category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a category
// @route   DELETE /api/catalog/categories/:id
// @access  Private/Admin
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // Check if sub-categories exist
    const subCategoriesExist = await SubCategory.findOne({ category: req.params.id });
    if (subCategoriesExist) {
      return res.status(400).json({ success: false, message: 'Cannot delete category with associated sub-categories' });
    }

    // Check if products exist
    const productsExist = await Product.findOne({ category: req.params.id });
    if (productsExist) {
      return res.status(400).json({ success: false, message: 'Cannot delete category with associated products' });
    }

    await Category.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// --- SUB-CATEGORIES ---

// @desc    Get all sub-categories (optionally filter by category)
// @route   GET /api/catalog/subcategories
// @access  Public
exports.getSubCategories = async (req, res, next) => {
  try {
    const { category } = req.query;
    let query = {};

    if (category) {
      query.category = category;
    }

    const subCategories = await SubCategory.find(query)
      .populate('category', 'name')
      .sort({ name: 1 });

    res.status(200).json({ success: true, count: subCategories.length, data: subCategories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a sub-category
// @route   POST /api/catalog/subcategories
// @access  Private/Admin
exports.createSubCategory = async (req, res, next) => {
  try {
    const { name, category, description } = req.body;

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ success: false, message: 'Parent category not found' });
    }

    const existing = await SubCategory.findOne({ name, category });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Sub-category with this name already exists in the selected category' });
    }

    const subCategory = await SubCategory.create({ name, category, description });
    res.status(201).json({ success: true, data: subCategory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a sub-category
// @route   PUT /api/catalog/subcategories/:id
// @access  Private/Admin
exports.updateSubCategory = async (req, res, next) => {
  try {
    const { name, category, description } = req.body;
    let subCategory = await SubCategory.findById(req.params.id);

    if (!subCategory) {
      return res.status(404).json({ success: false, message: 'Sub-category not found' });
    }

    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(404).json({ success: false, message: 'Parent category not found' });
      }
    }

    subCategory = await SubCategory.findByIdAndUpdate(
      req.params.id,
      { name, category, description },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: subCategory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a sub-category
// @route   DELETE /api/catalog/subcategories/:id
// @access  Private/Admin
exports.deleteSubCategory = async (req, res, next) => {
  try {
    const subCategory = await SubCategory.findById(req.params.id);

    if (!subCategory) {
      return res.status(404).json({ success: false, message: 'Sub-category not found' });
    }

    // Check if products exist
    const productsExist = await Product.findOne({ subCategory: req.params.id });
    if (productsExist) {
      return res.status(400).json({ success: false, message: 'Cannot delete sub-category with associated products' });
    }

    await SubCategory.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Sub-category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// --- PRODUCTS ---

// @desc    Get all products (with search and filtering)
// @route   GET /api/catalog/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const { category, subCategory, search, isActive } = req.query;
    let query = {};

    // Filter by active status
    if (isActive !== undefined && isActive !== 'all') {
      query.isActive = isActive === 'true';
    } else if (isActive !== 'all') {
      query.isActive = true;
    }

    if (category) {
      query.category = category;
    }

    if (subCategory) {
      query.subCategory = subCategory;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const products = await Product.find(query)
      .populate('category', 'name')
      .populate('subCategory', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product details
// @route   GET /api/catalog/products/:id
// @access  Public
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name')
      .populate('subCategory', 'name');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a product (Admin only)
// @route   POST /api/catalog/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    const { name, code, category, subCategory, description, specifications, isActive } = req.body;

    const codeExists = await Product.findOne({ code });
    if (codeExists) {
      return res.status(400).json({ success: false, message: `Product code ${code} is already registered` });
    }

    // Parse specifications JSON if it comes as a string (multipart form-data)
    let parsedSpecs = [];
    if (specifications) {
      try {
        parsedSpecs = typeof specifications === 'string' ? JSON.parse(specifications) : specifications;
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid specifications format. Expected JSON array.' });
      }
    }

    // Map files
    const images = [];
    const documents = [];

    if (req.files) {
      if (req.files.images) {
        req.files.images.forEach(file => {
          images.push(`/uploads/products/${file.filename}`);
        });
      }
      if (req.files.documents) {
        req.files.documents.forEach(file => {
          documents.push(`/uploads/documents/${file.filename}`);
        });
      }
    }

    const product = await Product.create({
      name,
      code,
      category,
      subCategory: (subCategory && subCategory.trim() !== '') ? subCategory : null,
      description,
      specifications: parsedSpecs,
      images,
      documents,
      isActive: isActive !== undefined ? isActive === 'true' || isActive === true : true
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error('CREATE PRODUCT ERROR:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a product (Admin only)
// @route   PUT /api/catalog/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    const { name, code, category, subCategory, description, specifications, isActive, removeImages, removeDocuments } = req.body;
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (code && code !== product.code) {
      const codeExists = await Product.findOne({ code });
      if (codeExists) {
        return res.status(400).json({ success: false, message: `Product code ${code} is already registered` });
      }
    }

    // Parse specifications JSON if it comes as a string
    let parsedSpecs = product.specifications;
    if (specifications) {
      try {
        parsedSpecs = typeof specifications === 'string' ? JSON.parse(specifications) : specifications;
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid specifications format. Expected JSON array.' });
      }
    }

    // Modify existing file arrays
    let images = [...product.images];
    let documents = [...product.documents];

    // Remove files if requested
    if (removeImages) {
      const toRemove = typeof removeImages === 'string' ? JSON.parse(removeImages) : removeImages;
      images = images.filter(img => {
        const keep = !toRemove.includes(img);
        if (!keep) {
          // Delete file physically
          const filepath = path.join(__dirname, '..', img);
          if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
        }
        return keep;
      });
    }

    if (removeDocuments) {
      const toRemove = typeof removeDocuments === 'string' ? JSON.parse(removeDocuments) : removeDocuments;
      documents = documents.filter(doc => {
        const keep = !toRemove.includes(doc);
        if (!keep) {
          // Delete file physically
          const filepath = path.join(__dirname, '..', doc);
          if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
        }
        return keep;
      });
    }

    // Append new uploaded files
    if (req.files) {
      if (req.files.images) {
        req.files.images.forEach(file => {
          images.push(`/uploads/products/${file.filename}`);
        });
      }
      if (req.files.documents) {
        req.files.documents.forEach(file => {
          documents.push(`/uploads/documents/${file.filename}`);
        });
      }
    }

    const updatedData = {
      name: name || product.name,
      code: code || product.code,
      category: category || product.category,
      subCategory: subCategory !== undefined 
        ? ((subCategory && subCategory.trim() !== '') ? subCategory : null) 
        : product.subCategory,
      description: description || product.description,
      specifications: parsedSpecs,
      images,
      documents,
      isActive: isActive !== undefined ? isActive === 'true' || isActive === true : product.isActive
    };

    product = await Product.findByIdAndUpdate(req.params.id, updatedData, { new: true, runValidators: true });

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a product (Admin only)
// @route   DELETE /api/catalog/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Delete product images physically
    product.images.forEach(img => {
      const filepath = path.join(__dirname, '..', img);
      if (fs.existsSync(filepath)) {
        try { fs.unlinkSync(filepath); } catch(e) {}
      }
    });

    // Delete documents physically
    product.documents.forEach(doc => {
      const filepath = path.join(__dirname, '..', doc);
      if (fs.existsSync(filepath)) {
        try { fs.unlinkSync(filepath); } catch(e) {}
      }
    });

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
