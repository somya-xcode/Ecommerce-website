const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Get dashboard metrics & stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      const totalProducts = global.mockProducts.length;
      const totalOrders = global.mockOrders.length;
      
      const paidOrders = global.mockOrders.filter((o) => o.paymentStatus === 'paid');
      const totalRevenue = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);

      // Populate user names for recent orders
      const recentOrders = global.mockOrders.slice(0, 5).map((order) => {
        const u = global.mockUsers.find((user) => user._id === order.user);
        return {
          ...order,
          user: u ? { name: u.name, email: u.email } : { name: 'Customer' },
        };
      });

      return res.json({
        totalProducts,
        totalOrders,
        totalRevenue: Number(totalRevenue.toFixed(2)),
        recentOrders,
      });
    }

    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    // Sum revenue for all paid orders
    const paidOrders = await Order.find({ paymentStatus: 'paid' });
    const totalRevenue = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    // Get 5 most recent orders with user populated
    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalProducts,
      totalOrders,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders list (for management table)
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res, next) => {
  try {
    if (global.isMockDb) {
      const populatedOrders = global.mockOrders.map((order) => {
        const u = global.mockUsers.find((user) => user._id === order.user);
        return {
          ...order,
          user: u ? { name: u.name, email: u.email } : { name: 'Customer' },
        };
      });
      return res.json(populatedOrders);
    }

    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Update delivery/shipment status of an order
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (
      ![
        'placed',
        'confirmed',
        'processing',
        'shipped',
        'out-for-delivery',
        'delivered',
        'cancelled',
        'returned',
      ].includes(status)
    ) {
      res.status(400);
      throw new Error('Invalid order status');
    }

    if (global.isMockDb) {
      const order = global.mockOrders.find((o) => o._id === req.params.id);
      if (!order) {
        res.status(404);
        throw new Error('Order not found');
      }

      order.orderStatus = status;
      return res.json(order);
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    order.orderStatus = status;
    const updatedOrder = await order.save();

    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
  getAllOrders,
  updateOrderStatus,
};
