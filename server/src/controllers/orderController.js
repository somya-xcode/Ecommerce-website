const crypto = require('crypto');
const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Product = require('../models/Product');

const FREE_DELIVERY_THRESHOLD = 999;
const DELIVERY_FEE = 99;

let razorpay;
const getRazorpay = () => {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) return null;
  if (!razorpay) {
    razorpay = new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET,
    });
  }
  return razorpay;
};

const validateAddress = (address) => {
  const requiredFields = ['street', 'city', 'state', 'postalCode', 'country'];
  if (
    !address ||
    requiredFields.some(
      (field) => typeof address[field] !== 'string' || !address[field].trim()
    )
  ) {
    const error = new Error('Please provide a complete delivery address');
    error.statusCode = 400;
    throw error;
  }

  if (!/^[1-9]\d{5}$/.test(address.postalCode.trim())) {
    const error = new Error('Please provide a valid 6-digit Indian PIN code');
    error.statusCode = 400;
    throw error;
  }
};

const getPricedItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    const error = new Error('No items in order');
    error.statusCode = 400;
    throw error;
  }

  const quantities = new Map();
  for (const item of items) {
    if (
      !item ||
      typeof item.product !== 'string' ||
      !Number.isInteger(Number(item.quantity)) ||
      Number(item.quantity) < 1 ||
      Number(item.quantity) > 99
    ) {
      const error = new Error('Each item must have a valid product and quantity');
      error.statusCode = 400;
      throw error;
    }
    quantities.set(
      item.product,
      (quantities.get(item.product) || 0) + Number(item.quantity)
    );
  }

  let products;
  if (global.isMockDb) {
    products = [...quantities.keys()].map((id) =>
      global.mockProducts.find((product) => product._id === id)
    );
  } else {
    const ids = [...quantities.keys()];
    if (ids.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      const error = new Error('One or more products are invalid');
      error.statusCode = 400;
      throw error;
    }
    products = await Product.find({ _id: { $in: ids } });
  }

  if (products.some((product) => !product)) {
    const error = new Error('One or more products are no longer available');
    error.statusCode = 400;
    throw error;
  }

  const pricedItems = products.map((product) => {
    const quantity = quantities.get(product._id.toString());
    if (quantity > product.stock) {
      const error = new Error(`${product.name} does not have enough stock`);
      error.statusCode = 409;
      throw error;
    }
    return {
      product: product._id,
      name: product.name,
      quantity,
      price: product.price,
      image: product.images?.[0] || '',
    };
  });

  const subtotal = pricedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

  return {
    items: pricedItems,
    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee,
    totalAmount: Number((subtotal + deliveryFee).toFixed(2)),
  };
};

const updateStock = async (items, direction) => {
  const updated = [];
  try {
    for (const item of items) {
      if (global.isMockDb) {
        const product = global.mockProducts.find(
          (entry) => entry._id.toString() === item.product.toString()
        );
        if (!product || (direction < 0 && product.stock < item.quantity)) {
          const error = new Error(`${item.name} is no longer available in this quantity`);
          error.statusCode = 409;
          throw error;
        }
        product.stock += direction * item.quantity;
        updated.push(item);
      } else {
        const filter = { _id: item.product };
        if (direction < 0) filter.stock = { $gte: item.quantity };
        const product = await Product.findOneAndUpdate(
          filter,
          { $inc: { stock: direction * item.quantity } },
          { new: true }
        );
        if (!product) {
          const error = new Error(`${item.name} is no longer available in this quantity`);
          error.statusCode = 409;
          throw error;
        }
        updated.push(item);
      }
    }
  } catch (error) {
    for (const item of updated.reverse()) {
      if (global.isMockDb) {
        const product = global.mockProducts.find(
          (entry) => entry._id.toString() === item.product.toString()
        );
        if (product) product.stock -= direction * item.quantity;
      } else {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: -direction * item.quantity } }
        );
      }
    }
    throw error;
  }
};

const saveOrder = async ({
  userId,
  items,
  shippingAddress,
  paymentMethod,
  paymentStatus,
  razorpayOrderId,
  razorpayPaymentId,
}) => {
  const totals = await getPricedItems(items);
  validateAddress(shippingAddress);
  const orderData = {
    user: userId,
    ...totals,
    shippingAddress,
    paymentMethod,
    paymentStatus,
    orderStatus: 'placed',
    razorpayOrderId,
    razorpayPaymentId,
  };

  await updateStock(totals.items, -1);
  try {
    if (global.isMockDb) {
      if (
        razorpayPaymentId &&
        global.mockOrders.some((order) => order.razorpayPaymentId === razorpayPaymentId)
      ) {
        const error = new Error('This payment has already been used');
        error.statusCode = 409;
        throw error;
      }
      const order = {
        ...orderData,
        _id: `mock_ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date(),
      };
      global.mockOrders.unshift(order);
      return order;
    }

    return await Order.create(orderData);
  } catch (error) {
    await updateStock(totals.items, 1);
    throw error;
  }
};

const createRazorpayOrder = async (req, res, next) => {
  try {
    const gateway = getRazorpay();
    if (!gateway) {
      return res.status(503).json({
        message: 'Online payments are not configured. Choose Cash on Delivery.',
      });
    }

    const totals = await getPricedItems(req.body.items);
    const amount = Math.round(totals.totalAmount * 100);
    const razorpayOrder = await gateway.orders.create({
      amount,
      currency: 'INR',
      receipt: `order_${Date.now()}`,
      notes: { userId: req.user._id.toString() },
    });

    return res.json({
      id: razorpayOrder.id,
      amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      totalAmount: totals.totalAmount,
    });
  } catch (error) {
    next(error);
  }
};

const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
      items,
      shippingAddress,
    } = req.body;
    const gateway = getRazorpay();
    if (!gateway) {
      return res.status(503).json({ message: 'Online payments are not configured' });
    }
    if (
      typeof razorpayOrderId !== 'string' ||
      typeof razorpayPaymentId !== 'string' ||
      typeof razorpaySignature !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(razorpaySignature)
    ) {
      return res.status(400).json({ message: 'Invalid payment verification details' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest();
    const received = Buffer.from(razorpaySignature, 'hex');
    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({ message: 'Payment signature verification failed' });
    }

    const totals = await getPricedItems(items);
    const payment = await gateway.payments.fetch(razorpayPaymentId);
    if (
      payment.order_id !== razorpayOrderId ||
      payment.status !== 'captured' ||
      payment.amount !== Math.round(totals.totalAmount * 100) ||
      payment.currency !== 'INR'
    ) {
      return res.status(400).json({ message: 'Payment is not captured for this order total' });
    }

    const order = await saveOrder({
      userId: req.user._id,
      items,
      shippingAddress,
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
      razorpayOrderId,
      razorpayPaymentId,
    });
    return res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

const createOrder = async (req, res, next) => {
  try {
    if (req.body.paymentMethod !== 'cod') {
      return res.status(400).json({
        message: 'Use the verified payment flow for online orders',
      });
    }

    const order = await saveOrder({
      userId: req.user._id,
      items: req.body.items,
      shippingAddress: req.body.shippingAddress,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
    });
    return res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      return res.json(
        global.mockOrders.filter((order) => order.user === req.user._id)
      );
    }
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      const order = global.mockOrders.find((entry) => entry._id === req.params.id);
      if (!order) return res.status(404).json({ message: 'Order not found' });
      if (order.user !== req.user._id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to view this order' });
      }
      const ordUser = global.mockUsers.find((user) => user._id === order.user);
      return res.json({
        ...order,
        user: ordUser
          ? { _id: ordUser._id, name: ordUser.name, email: ordUser.email }
          : null,
        items: order.items.map((item) => {
          const product = global.mockProducts.find(
            (entry) => entry._id === item.product.toString()
          );
          return {
            ...item,
            product: product
              ? { _id: product._id, name: product.name, images: product.images, category: product.category }
              : null,
          };
        }),
      });
    }

    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product', 'name images category');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }
    return res.json(order);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
  createOrder,
  getMyOrders,
  getOrderById,
};
