const Product = require('../models/Product');
const { getRecommendationsForProduct } = require('../services/recommendationService');

// @desc    Get all products (with search, filter, sorting, pagination)
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 8;
    const skip = (page - 1) * limit;

    if (global.isMockDb) {
      let filtered = [...global.mockProducts];

      // 1. Search Query
      if (req.query.search) {
        const keyword = req.query.search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(keyword) ||
            p.description.toLowerCase().includes(keyword)
        );
      }

      // 2. Category Filter
      if (req.query.category && req.query.category !== 'All') {
        filtered = filtered.filter((p) => p.category === req.query.category);
      }

      // 3. Price Filter
      if (req.query.minPrice) {
        filtered = filtered.filter((p) => p.price >= Number(req.query.minPrice));
      }
      if (req.query.maxPrice) {
        filtered = filtered.filter((p) => p.price <= Number(req.query.maxPrice));
      }

      // Sorting
      if (req.query.sort) {
        switch (req.query.sort) {
          case 'priceAsc':
            filtered.sort((a, b) => a.price - b.price);
            break;
          case 'priceDesc':
            filtered.sort((a, b) => b.price - a.price);
            break;
          case 'popularity':
            filtered.sort((a, b) => b.rating - a.rating);
            break;
          case 'newest':
          default:
            // Mock created date sorting
            break;
        }
      }

      const total = filtered.length;
      const paginated = filtered.slice(skip, skip + limit);

      return res.json({
        products: paginated,
        page,
        pages: Math.ceil(total / limit) || 1,
        total,
      });
    }

    // Database path
    const query = {};
    if (req.query.search) {
      query.name = { $regex: req.query.search, $options: 'i' };
    }
    if (req.query.category && req.query.category !== 'All') {
      query.category = req.query.category;
    }
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    let sortOptions = { createdAt: -1 };
    if (req.query.sort) {
      switch (req.query.sort) {
        case 'priceAsc':
          sortOptions = { price: 1 };
          break;
        case 'priceDesc':
          sortOptions = { price: -1 };
          break;
        case 'newest':
          sortOptions = { createdAt: -1 };
          break;
        case 'popularity':
          sortOptions = { rating: -1 };
          break;
        default:
          sortOptions = { createdAt: -1 };
      }
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    res.json({
      products,
      page,
      pages: Math.ceil(total / limit) || 1,
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      const product = global.mockProducts.find((p) => p._id === req.params.id);
      if (!product) {
        res.status(404);
        throw new Error('Product not found');
      }
      return res.json(product);
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock, tags } = req.body;

    let images = ['/uploads/placeholder.jpg'];
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => `/uploads/${file.filename}`);
    } else if (req.body.images) {
      images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    const tagsArray = tags
      ? typeof tags === 'string'
        ? tags.split(',').map((t) => t.trim())
        : tags
      : [];

    if (global.isMockDb) {
      const mockProd = {
        _id: `mock_prod_${Date.now()}`,
        name,
        description,
        price: Number(price),
        category,
        images,
        stock: Number(stock),
        tags: tagsArray,
        rating: 0,
        numReviews: 0,
        reviews: [],
        createdAt: new Date(),
      };
      global.mockProducts.unshift(mockProd); // Prepend to show first
      return res.status(201).json(mockProd);
    }

    const product = new Product({
      name,
      description,
      price: Number(price),
      category,
      images,
      stock: Number(stock),
      tags: tagsArray,
      rating: 0,
      numReviews: 0,
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock, tags } = req.body;

    let images = null;
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => `/uploads/${file.filename}`);
    } else if (req.body.images) {
      images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    if (global.isMockDb) {
      const index = global.mockProducts.findIndex((p) => p._id === req.params.id);
      if (index === -1) {
        res.status(404);
        throw new Error('Product not found');
      }

      const prod = global.mockProducts[index];
      prod.name = name || prod.name;
      prod.description = description || prod.description;
      prod.price = price !== undefined ? Number(price) : prod.price;
      prod.category = category || prod.category;
      prod.stock = stock !== undefined ? Number(stock) : prod.stock;

      if (tags) {
        prod.tags = typeof tags === 'string'
          ? tags.split(',').map((t) => t.trim())
          : tags;
      }
      if (images) {
        prod.images = images;
      }

      return res.json(prod);
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.category = category || product.category;
    product.stock = stock !== undefined ? Number(stock) : product.stock;

    if (tags) {
      product.tags = typeof tags === 'string'
        ? tags.split(',').map((t) => t.trim())
        : tags;
    }
    if (images) {
      product.images = images;
    }

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      const index = global.mockProducts.findIndex((p) => p._id === req.params.id);
      if (index === -1) {
        res.status(404);
        throw new Error('Product not found');
      }
      global.mockProducts.splice(index, 1);
      return res.json({ message: 'Product successfully deleted' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    await Product.deleteOne({ _id: req.params.id });
    res.json({ message: 'Product successfully deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Add review to product
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    if (global.isMockDb) {
      const product = global.mockProducts.find((p) => p._id === req.params.id);
      if (!product) {
        res.status(404);
        throw new Error('Product not found');
      }

      const alreadyReviewed = product.reviews.find(
        (r) => r.user === req.user._id
      );
      if (alreadyReviewed) {
        res.status(400);
        throw new Error('Product already reviewed');
      }

      const review = {
        _id: `mock_rev_${Date.now()}`,
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
        createdAt: new Date(),
      };

      product.reviews.push(review);
      product.numReviews = product.reviews.length;
      const totalRating = product.reviews.reduce((sum, rev) => sum + rev.rating, 0);
      product.rating = Number((totalRating / product.reviews.length).toFixed(1));

      return res.status(201).json({ message: 'Review added' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      res.status(400);
      throw new Error('Product already reviewed');
    }

    const review = {
      name: req.user.name,
      rating: Number(rating),
      comment,
      user: req.user._id,
    };

    product.reviews.push(review);
    product.calculateAverageRating();

    await product.save();
    res.status(201).json({ message: 'Review added' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get AI recommendations for a product
// @route   GET /api/recommendations/:productId
// @access  Public
const getProductRecommendations = async (req, res, next) => {
  try {
    const recommendations = await getRecommendationsForProduct(req.params.productId);
    res.json(recommendations);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
  getProductRecommendations,
};
