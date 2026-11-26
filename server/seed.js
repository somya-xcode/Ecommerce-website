require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Product = require('./src/models/Product');
const Order = require('./src/models/Order');
const { sampleProducts } = require('./src/data/sampleProducts');

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce';
    console.log(`Connecting to database at ${mongoUri} for seeding...`);
    await mongoose.connect(mongoUri);
    console.log('Connected to Database. Cleansing old data...');

    await User.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();

    await new User({
      name: 'Admin Manager',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
    }).save();

    await new User({
      name: 'John Customer',
      email: 'user@example.com',
      password: 'password123',
      role: 'user',
    }).save();

    console.log(`Inserting ${sampleProducts.length} sample products...`);
    await Product.insertMany(sampleProducts);

    console.log('Database Seeding Successful! Exiting...');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDB();
