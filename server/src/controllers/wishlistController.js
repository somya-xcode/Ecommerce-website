const mongoose = require('mongoose');
const Product = require('../models/Product');
const Wishlist = require('../models/Wishlist');

const getWishlist = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      global.mockWishlists = global.mockWishlists || [];
      const wishlist = global.mockWishlists.find((entry) => entry.user === req.user._id);
      const products = (wishlist?.products || [])
        .map((id) => global.mockProducts.find((product) => product._id === id))
        .filter(Boolean);
      return res.json({ products });
    }

    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
    return res.json({ products: wishlist?.products || [] });
  } catch (error) {
    next(error);
  }
};

const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (typeof productId !== 'string' || !productId.trim()) {
      return res.status(400).json({ message: 'A product ID is required' });
    }

    if (global.isMockDb) {
      global.mockWishlists = global.mockWishlists || [];
      const product = global.mockProducts.find((entry) => entry._id === productId);
      if (!product) return res.status(404).json({ message: 'Product not found' });

      let wishlist = global.mockWishlists.find((entry) => entry.user === req.user._id);
      if (!wishlist) {
        wishlist = { user: req.user._id, products: [] };
        global.mockWishlists.push(wishlist);
      }
      if (!wishlist.products.includes(productId)) wishlist.products.push(productId);
      return res.status(201).json({ products: wishlist.products.map((id) => global.mockProducts.find((entry) => entry._id === id)).filter(Boolean) });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const productExists = await Product.exists({ _id: productId });
    if (!productExists) return res.status(404).json({ message: 'Product not found' });

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $addToSet: { products: productId } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).populate('products');
    return res.status(201).json({ products: wishlist.products });
  } catch (error) {
    next(error);
  }
};

const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (global.isMockDb) {
      global.mockWishlists = global.mockWishlists || [];
      const wishlist = global.mockWishlists.find((entry) => entry.user === req.user._id);
      if (wishlist) {
        wishlist.products = wishlist.products.filter((id) => id !== productId);
      }
      const products = (wishlist?.products || [])
        .map((id) => global.mockProducts.find((product) => product._id === id))
        .filter(Boolean);
      return res.json({ products });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { products: productId } },
      { new: true }
    ).populate('products');
    return res.json({ products: wishlist?.products || [] });
  } catch (error) {
    next(error);
  }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
