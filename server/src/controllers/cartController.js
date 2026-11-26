const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const serializeProduct = (product, quantity) => ({
  product: product._id.toString(),
  name: product.name,
  price: product.price,
  image: product.images?.[0] || '/uploads/placeholder.jpg',
  quantity,
  stock: product.stock,
});

const getCart = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      global.mockCarts = global.mockCarts || [];
      const cart = global.mockCarts.find((entry) => entry.user === req.user._id);
      const items = (cart?.items || [])
        .map((item) => {
          const product = global.mockProducts.find(
            (entry) => entry._id === item.product
          );
          return product ? serializeProduct(product, item.quantity) : null;
        })
        .filter(Boolean);
      return res.json({ items });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    const items = (cart?.items || [])
      .filter((item) => item.product)
      .map((item) => serializeProduct(item.product, item.quantity));
    return res.json({ items });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const quantity = Number(req.body.quantity || 1);
    if (
      typeof productId !== 'string' ||
      !productId.trim() ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      return res.status(400).json({ message: 'A valid product ID and quantity are required' });
    }

    if (global.isMockDb) {
      global.mockCarts = global.mockCarts || [];
      const product = global.mockProducts.find((entry) => entry._id === productId);
      if (!product) return res.status(404).json({ message: 'Product not found' });
      let cart = global.mockCarts.find((entry) => entry.user === req.user._id);
      if (!cart) {
        cart = { user: req.user._id, items: [] };
        global.mockCarts.push(cart);
      }
      const item = cart.items.find((entry) => entry.product === productId);
      if ((item?.quantity || 0) + quantity > product.stock) {
        return res.status(409).json({ message: `Only ${product.stock} units of ${product.name} are available` });
      }
      if (item) item.quantity += quantity;
      else cart.items.push({ product: productId, quantity });
      return res.status(201).json({
        items: cart.items.map((entry) => {
          const currentProduct = global.mockProducts.find(
            (productEntry) => productEntry._id === entry.product
          );
          return serializeProduct(currentProduct, entry.quantity);
        }),
      });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const cart = await Cart.findOne({ user: req.user._id });
    const currentItem = cart?.items.find(
      (entry) => entry.product.toString() === productId
    );
    if ((currentItem?.quantity || 0) + quantity > product.stock) {
      return res.status(409).json({ message: `Only ${product.stock} units of ${product.name} are available` });
    }
    const updatedCart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $inc: { 'items.$[item].quantity': quantity } },
      {
        new: true,
        arrayFilters: [{ 'item.product': productId }],
      }
    );
    const savedCart =
      updatedCart ||
      (await Cart.create({
        user: req.user._id,
        items: [{ product: productId, quantity }],
      }));
    if (updatedCart && !currentItem) {
      savedCart.items.push({ product: productId, quantity });
      await savedCart.save();
    }
    await savedCart.populate('items.product');
    return res.status(201).json({
      items: savedCart.items.map((entry) =>
        serializeProduct(entry.product, entry.quantity)
      ),
    });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ message: 'Quantity must be between 1 and 99' });
    }

    if (global.isMockDb) {
      global.mockCarts = global.mockCarts || [];
      const cart = global.mockCarts.find((entry) => entry.user === req.user._id);
      const item = cart?.items.find((entry) => entry.product === productId);
      const product = global.mockProducts.find((entry) => entry._id === productId);
      if (!item || !product) return res.status(404).json({ message: 'Cart item not found' });
      if (quantity > product.stock) {
        return res.status(409).json({ message: `Only ${product.stock} units of ${product.name} are available` });
      }
      item.quantity = quantity;
      return res.json({
        items: cart.items.map((entry) => {
          const currentProduct = global.mockProducts.find(
            (productEntry) => productEntry._id === entry.product
          );
          return serializeProduct(currentProduct, entry.quantity);
        }),
      });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (quantity > product.stock) {
      return res.status(409).json({ message: `Only ${product.stock} units of ${product.name} are available` });
    }
    const cart = await Cart.findOne({ user: req.user._id });
    const item = cart?.items.find((entry) => entry.product.toString() === productId);
    if (!item) return res.status(404).json({ message: 'Cart item not found' });
    item.quantity = quantity;
    await cart.save();
    await cart.populate('items.product');
    return res.json({
      items: cart.items.map((entry) =>
        serializeProduct(entry.product, entry.quantity)
      ),
    });
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (global.isMockDb) {
      global.mockCarts = global.mockCarts || [];
      const cart = global.mockCarts.find((entry) => entry.user === req.user._id);
      if (cart) cart.items = cart.items.filter((item) => item.product !== productId);
      const items = (cart?.items || [])
        .map((item) => {
          const product = global.mockProducts.find((entry) => entry._id === item.product);
          return product ? serializeProduct(product, item.quantity) : null;
        })
        .filter(Boolean);
      return res.json({ items });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { items: { product: productId } } },
      { new: true }
    ).populate('items.product');
    const items = (cart?.items || [])
      .filter((item) => item.product)
      .map((item) => serializeProduct(item.product, item.quantity));
    return res.json({ items });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      global.mockCarts = global.mockCarts || [];
      const cart = global.mockCarts.find((entry) => entry.user === req.user._id);
      if (cart) cart.items = [];
    } else {
      await Cart.findOneAndUpdate(
        { user: req.user._id },
        { $set: { items: [] } }
      );
    }
    return res.json({ items: [] });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
