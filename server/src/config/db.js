const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.isMockDb = false;
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    console.warn('\n===============================================================');
    console.warn('WARNING: Running in MOCK IN-MEMORY DATABASE mode (MongoDB offline)');
    console.warn('All signup, login, cart checkouts, and admin actions will save');
    console.warn('to memory. Server will stay online and functional!');
    console.warn('===============================================================\n');
    global.isMockDb = true;
    
    // Initialize mock data structures
    global.mockUsers = [
      {
        _id: 'mock_admin_123',
        name: 'Admin Manager',
        email: 'admin@example.com',
        password: 'admin123', // plain text for simple mock check
        role: 'admin',
        createdAt: new Date(),
      },
      {
        _id: 'mock_user_123',
        name: 'John Customer',
        email: 'user@example.com',
        password: 'password123',
        role: 'user',
        createdAt: new Date(),
      }
    ];

    global.mockProducts = [
      {
        _id: 'mock_prod_1',
        name: 'Stealth ANC Wireless Headphones',
        description: 'Immersive sound with hybrid Active Noise Cancelling (ANC), 40-hour playback duration, soft memory foam earcups, and dual microphone arrays.',
        price: 189.99,
        category: 'Electronics',
        images: ['/uploads/headphones.webp'],
        stock: 25,
        rating: 4.8,
        numReviews: 12,
        tags: ['audio', 'wireless', 'anc', 'electronics'],
        reviews: []
      },
      {
        _id: 'mock_prod_2',
        name: 'Quantum Soundbar X3',
        description: '3.1 channel Bluetooth soundbar with wireless subwoofer, Dolby Atmos support, dedicated Dialogue Enhancement mode, and optical + HDMI ARC.',
        price: 249.99,
        category: 'Electronics',
        images: ['/uploads/soundbar.webp'],
        stock: 12,
        rating: 4.5,
        numReviews: 0,
        tags: ['audio', 'home theater', 'bluetooth', 'electronics'],
        reviews: []
      },
      {
        _id: 'mock_prod_3',
        name: 'Apex Sports Smartwatch',
        description: 'Rugged fitness watch featuring an AMOLED color display, built-in GPS tracker, continuous heart rate sensor, and 10-day battery life.',
        price: 159.99,
        category: 'Electronics',
        images: ['/uploads/smartwatch.webp'],
        stock: 30,
        rating: 4.6,
        numReviews: 0,
        tags: ['wearables', 'sports', 'smartwatch', 'electronics'],
        reviews: []
      },
      {
        _id: 'mock_prod_4',
        name: 'Minimalist Leather Wallet',
        description: 'Ultra-thin front pocket card sleeve handcrafted from premium full-grain Italian leather, featuring RFID blocking technology.',
        price: 49.99,
        category: 'Accessories',
        images: ['/uploads/wallet.webp'],
        stock: 50,
        rating: 4.7,
        numReviews: 0,
        tags: ['leather', 'wallet', 'minimalist', 'accessories'],
        reviews: []
      },
      {
        _id: 'mock_prod_5',
        name: 'Urban Explorer Waterproof Backpack',
        description: 'Roll-top travel pack constructed from durable Cordura fabric, complete with a padded 15.6-inch laptop pocket.',
        price: 89.99,
        category: 'Accessories',
        images: ['/uploads/backpack.webp'],
        stock: 20,
        rating: 4.4,
        numReviews: 0,
        tags: ['travel', 'backpack', 'waterproof', 'accessories'],
        reviews: []
      },
      {
        _id: 'mock_prod_6',
        name: 'Infinity Loop Wool Scarf',
        description: 'Luxurious merino wool scarf featuring an intricate cable knit design. Soft, warm, and highly breathable.',
        price: 39.99,
        category: 'Clothing',
        images: ['/uploads/scarf.webp'],
        stock: 40,
        rating: 4.9,
        numReviews: 0,
        tags: ['winter', 'scarf', 'wool', 'clothing'],
        reviews: []
      }
    ];

    global.mockOrders = [];
  }
};

module.exports = connectDB;
