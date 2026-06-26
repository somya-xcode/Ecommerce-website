require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Product = require('./src/models/Product');
const Order = require('./src/models/Order');

const products = [
  {
    name: 'Stealth ANC Wireless Headphones',
    description: 'Immersive sound with hybrid Active Noise Cancelling (ANC), 40-hour playback duration, soft memory foam earcups, and dual microphone arrays for crystal clear calls.',
    price: 189.99,
    category: 'Electronics',
    images: ['/uploads/headphones.webp'],
    stock: 25,
    rating: 4.8,
    numReviews: 12,
    tags: ['audio', 'wireless', 'anc', 'electronics'],
    reviews: [
      { name: 'Alice Smith', rating: 5, comment: 'Incredible noise cancelling! Highly recommend.', user: new mongoose.Types.ObjectId() },
      { name: 'Bob Johnson', rating: 4, comment: 'Very comfortable, but a bit bass-heavy.', user: new mongoose.Types.ObjectId() }
    ]
  },
  {
    name: 'Quantum Soundbar X3',
    description: '3.1 channel Bluetooth soundbar with wireless subwoofer, Dolby Atmos support, dedicated Dialogue Enhancement mode, and optical + HDMI ARC connectivity options.',
    price: 249.99,
    category: 'Electronics',
    images: ['/uploads/soundbar.webp'],
    stock: 12,
    rating: 4.5,
    numReviews: 5,
    tags: ['audio', 'home theater', 'bluetooth', 'electronics'],
    reviews: []
  },
  {
    name: 'Apex Sports Smartwatch',
    description: 'Rugged fitness watch featuring a AMOLED color display, built-in GPS tracker, continuous optical heart rate sensor, blood oxygen saturation monitor, and 10-day battery life.',
    price: 159.99,
    category: 'Electronics',
    images: ['/uploads/smartwatch.webp'],
    stock: 30,
    rating: 4.6,
    numReviews: 8,
    tags: ['wearables', 'sports', 'smartwatch', 'electronics'],
    reviews: []
  },
  {
    name: 'Minimalist Leather Wallet',
    description: 'Ultra-thin front pocket card sleeve handcrafted from premium full-grain Italian leather, featuring RFID blocking technology and a pull-tab quick access slot for card storage.',
    price: 49.99,
    category: 'Accessories',
    images: ['/uploads/wallet.webp'],
    stock: 50,
    rating: 4.7,
    numReviews: 22,
    tags: ['leather', 'wallet', 'minimalist', 'accessories'],
    reviews: []
  },
  {
    name: 'Urban Explorer Waterproof Backpack',
    description: 'Roll-top travel pack constructed from durable Cordura fabric, complete with a padded 15.6-inch laptop pocket, hidden passport compartment, and ergonomic shoulder harnesses.',
    price: 89.99,
    category: 'Accessories',
    images: ['/uploads/backpack.webp'],
    stock: 20,
    rating: 4.4,
    numReviews: 14,
    tags: ['travel', 'backpack', 'waterproof', 'accessories'],
    reviews: []
  },
  {
    name: 'Infinity Loop Wool Scarf',
    description: 'Luxurious merino wool scarf featuring an intricate cable knit design. Soft, warm, and highly breathable — the perfect companion for chilly autumn and winter days.',
    price: 39.99,
    category: 'Clothing',
    images: ['/uploads/scarf.webp'],
    stock: 40,
    rating: 4.9,
    numReviews: 18,
    tags: ['winter', 'scarf', 'wool', 'clothing'],
    reviews: []
  },
  {
    name: 'Classic Fit Cotton Crewneck',
    description: 'Timeless short-sleeve shirt crafted from 100% pre-shrunk organic combed cotton. Features double-needle cover-stitched seams and a rib-knit collar for long-lasting comfort.',
    price: 24.99,
    category: 'Clothing',
    images: ['/uploads/crewneck.webp'],
    stock: 100,
    rating: 4.3,
    numReviews: 30,
    tags: ['basics', 'cotton', 'crewneck', 'clothing'],
    reviews: []
  },
  {
    name: 'ActiveDry Training Hoodie',
    description: 'Performance pullover athletic hoodie made of lightweight, moisture-wicking fleece. Features a 4-way stretch structure, standard utility zipper pocket, and thumbholes.',
    price: 64.99,
    category: 'Clothing',
    images: ['/uploads/hoodie.webp'],
    stock: 35,
    rating: 4.6,
    numReviews: 9,
    tags: ['athletics', 'fleece', 'hoodie', 'clothing'],
    reviews: []
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce';
    console.log(`Connecting to database at ${mongoUri} for seeding...`);
    await mongoose.connect(mongoUri);
    console.log('Connected to Database. Cleansing old data...');

    // Clear existing collections
    await User.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();

    console.log('Inserting default users...');

    // Create Admin User
    const adminUser = new User({
      name: 'Admin Manager',
      email: 'admin@example.com',
      password: 'admin123', // password pre-save hook hashes this
      role: 'admin',
    });
    await adminUser.save();

    // Create Customer User
    const customerUser = new User({
      name: 'John Customer',
      email: 'user@example.com',
      password: 'password123', // hashed automatically
      role: 'user',
    });
    await customerUser.save();

    console.log('Admin Account: admin@example.com / admin123');
    console.log('Customer Account: user@example.com / password123');

    console.log('Inserting sample products...');
    
    // Assign some valid user IDs to reviews for consistency if needed
    for (const prod of products) {
      if (prod.reviews && prod.reviews.length > 0) {
        prod.reviews.forEach(rev => {
          rev.user = customerUser._id;
        });
      }
      await Product.create(prod);
    }

    console.log('Database Seeding Successful! Exiting...');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDB();
