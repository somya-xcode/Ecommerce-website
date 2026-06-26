const express = require('express');
const {
  createPaymentIntent,
  createOrder,
  getMyOrders,
  getOrderById,
  stripeWebhook,
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Webhook is public (needs raw body in app.js)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

// Protected order routes
router.post('/create-payment-intent', protect, createPaymentIntent);
router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);
router.get('/:id', protect, getOrderById);

module.exports = router;
