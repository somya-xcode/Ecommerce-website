const stripePackage = require('stripe');
const Order = require('../models/Order');
const Product = require('../models/Product');

// Initialize Stripe helper with key validation check
let stripe;
const isStripeConfigured = () => {
  const key = process.env.STRIPE_SECRET_KEY;
  return key && key.startsWith('sk_test') && !key.includes('placeholder');
};

if (isStripeConfigured()) {
  stripe = stripePackage(process.env.STRIPE_SECRET_KEY);
}

// @desc    Create Stripe PaymentIntent
// @route   POST /api/orders/create-payment-intent
// @access  Private
const createPaymentIntent = async (req, res, next) => {
  try {
    const { items } = req.body;

    if (!items || items.length === 0) {
      res.status(400);
      throw new Error('No items in order');
    }

    if (global.isMockDb) {
      let totalCents = 0;
      for (const item of items) {
        const mockProduct = global.mockProducts.find((p) => p._id === item.product);
        if (!mockProduct) {
          res.status(404);
          throw new Error(`Product ${item.product} not found`);
        }
        totalCents += Math.round(mockProduct.price * 100) * item.quantity;
      }

      return res.json({
        clientSecret: `mock_secret_payment_${Date.now()}_for_${totalCents}`,
        amount: totalCents,
        isMock: true,
      });
    }

    // Calculate total amount on server side using product prices from DB
    let totalCents = 0;
    for (const item of items) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        res.status(404);
        throw new Error(`Product ${item.product} not found`);
      }
      totalCents += Math.round(dbProduct.price * 100) * item.quantity;
    }

    // Handle mock Stripe key scenarios
    if (!stripe) {
      console.warn('Stripe not configured or using placeholder keys. Using Mock Payment Intent.');
      return res.json({
        clientSecret: `mock_secret_payment_${Date.now()}_for_${totalCents}`,
        amount: totalCents,
        isMock: true,
      });
    }

    // Create a real PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalCents,
      currency: 'usd',
      metadata: { userId: req.user._id.toString() },
      automatic_payment_methods: { enabled: true },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      amount: totalCents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new order record in DB
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, totalAmount, stripePaymentIntentId } = req.body;

    if (!items || items.length === 0) {
      res.status(400);
      throw new Error('No items in order');
    }

    if (global.isMockDb) {
      const mockOrder = {
        _id: `mock_ord_${Date.now()}`,
        user: req.user._id,
        items: items.map((item) => ({
          _id: `mock_item_${Date.now()}_${Math.random()}`,
          product: item.product,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          image: item.image,
        })),
        shippingAddress,
        totalAmount,
        stripePaymentIntentId,
        paymentStatus: 'paid',
        orderStatus: 'processing',
        createdAt: new Date(),
      };

      global.mockOrders.unshift(mockOrder);

      // Deduct stock levels in mock products array
      for (const item of items) {
        const prod = global.mockProducts.find((p) => p._id === item.product);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
        }
      }

      return res.status(201).json(mockOrder);
    }

    // Create the order model
    const order = new Order({
      user: req.user._id,
      items: items.map((item) => ({
        product: item.product,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: item.image,
      })),
      shippingAddress,
      totalAmount,
      stripePaymentIntentId,
      paymentStatus: 'paid', 
    });

    // Save order
    const createdOrder = await order.save();

    // Deduct stock levels for each product
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    res.status(201).json(createdOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      const userOrders = global.mockOrders.filter((o) => o.user === req.user._id);
      return res.json(userOrders);
    }

    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      const order = global.mockOrders.find((o) => o._id === req.params.id);
      if (!order) {
        res.status(404);
        throw new Error('Order not found');
      }

      // Check access
      if (order.user !== req.user._id && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Not authorized to view this order');
      }

      // Resolve user object representation
      const ordUser = global.mockUsers.find((u) => u._id === order.user);
      const populatedItems = order.items.map((item) => {
        const prod = global.mockProducts.find((p) => p._id === item.product);
        return {
          ...item,
          product: prod ? { _id: prod._id, name: prod.name, images: prod.images, category: prod.category } : null,
        };
      });

      return res.json({
        ...order,
        user: ordUser ? { _id: ordUser._id, name: ordUser.name, email: ordUser.email } : null,
        items: populatedItems,
      });
    }

    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product', 'name images category');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Ensure user owns order or user is admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Stripe Webhook listener to update payment status
// @route   POST /api/orders/webhook
// @access  Public
const stripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    if (isStripeConfigured() && sig) {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );

      // Handle successful payment
      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        await Order.findOneAndUpdate(
          { stripePaymentIntentId: paymentIntent.id },
          { paymentStatus: 'paid' }
        );
      }
    }
    res.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
};

module.exports = {
  createPaymentIntent,
  createOrder,
  getMyOrders,
  getOrderById,
  stripeWebhook,
};
