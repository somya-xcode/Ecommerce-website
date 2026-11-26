const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { getMockProducts } = require('../data/sampleProducts');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.isMockDb = false;
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    if (process.env.NODE_ENV === 'production') {
      throw error;
    }

    console.warn('\n===============================================================');
    console.warn('WARNING: Running in MOCK IN-MEMORY DATABASE mode (MongoDB offline)');
    console.warn('All signup, login, cart checkouts, and admin actions will save');
    console.warn('to memory. Server will stay online and functional!');
    console.warn('===============================================================\n');
    global.isMockDb = true;
    global.mockUsers = [
      {
        _id: 'mock_admin_123',
        name: 'Admin Manager',
        email: 'admin@example.com',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin',
        createdAt: new Date(),
      },
      {
        _id: 'mock_user_123',
        name: 'John Customer',
        email: 'user@example.com',
        password: await bcrypt.hash('password123', 10),
        role: 'user',
        createdAt: new Date(),
      },
    ];
    global.mockProducts = getMockProducts();
    global.mockOrders = [];
  }
};

module.exports = connectDB;
