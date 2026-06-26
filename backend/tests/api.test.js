const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Product = require('../src/models/Product');

// Configure test database
const TEST_MONGO_URI = 'mongodb://localhost:27017/ecommerce_test';

beforeAll(async () => {
  // Override environment and connect
  process.env.MONGO_URI = TEST_MONGO_URI;
  process.env.JWT_SECRET = 'testsecretkey12345';
  try {
    if (mongoose.connection.readyState === 0) {
      // Set short connection timeout so it fails quickly if MongoDB is offline
      await mongoose.connect(TEST_MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    }
    global.isMockDb = false;
  } catch (error) {
    console.warn('\n--------------------------------------------------------------');
    console.warn('WARNING: Connecting to test Mongo failed. Falling back to Mock DB for tests!');
    console.warn('--------------------------------------------------------------\n');
    global.isMockDb = true;
    global.mockUsers = [];
    global.mockProducts = [];
    global.mockOrders = [];
  }
});

afterAll(async () => {
  // Clean up collections and close connection
  if (global.isMockDb) {
    return;
  }
  if (mongoose.connection.db) {
    await mongoose.connection.db.dropDatabase();
  }
  await mongoose.connection.close();
});

describe('E-Commerce API End-to-End Tests', () => {
  beforeEach(async () => {
    // Clear users and products before each test for clean test isolation
    if (global.isMockDb) {
      global.mockUsers = [];
      global.mockProducts = [];
      global.mockOrders = [];
    } else {
      await User.deleteMany();
      await Product.deleteMany();
    }
  });

  describe('Auth Routes', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Jane Tester',
          email: 'jane@example.com',
          password: 'securepassword123',
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.name).toEqual('Jane Tester');
      expect(res.body.user.role).toEqual('user');
    });

    it('should log in an existing user and return a token', async () => {
      // Pre-seed user
      if (global.isMockDb) {
        global.mockUsers.push({
          _id: 'mock_jane_123',
          name: 'Jane Tester',
          email: 'jane@example.com',
          password: 'securepassword123',
          role: 'user',
          createdAt: new Date(),
        });
      } else {
        await User.create({
          name: 'Jane Tester',
          email: 'jane@example.com',
          password: 'securepassword123',
        });
      }

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'jane@example.com',
          password: 'securepassword123',
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toEqual('jane@example.com');
    });
  });

  describe('Product Routes', () => {
    it('should list products and support filter queries', async () => {
      // Pre-seed products
      if (global.isMockDb) {
        global.mockProducts.push(
          {
            _id: 'mock_headset_1',
            name: 'Test Headset',
            description: 'A noise-cancelling test headset',
            price: 50.0,
            category: 'Electronics',
            stock: 10,
            tags: ['audio'],
          },
          {
            _id: 'mock_scarf_1',
            name: 'Test Scarf',
            description: 'A warm winter scarf',
            price: 20.0,
            category: 'Clothing',
            stock: 5,
            tags: ['winter'],
          }
        );
      } else {
        await Product.create([
          {
            name: 'Test Headset',
            description: 'A noise-cancelling test headset',
            price: 50.0,
            category: 'Electronics',
            stock: 10,
            tags: ['audio'],
          },
          {
            name: 'Test Scarf',
            description: 'A warm winter scarf',
            price: 20.0,
            category: 'Clothing',
            stock: 5,
            tags: ['winter'],
          },
        ]);
      }

      const res = await request(app)
        .get('/api/products')
        .query({ category: 'Electronics' });

      expect(res.statusCode).toEqual(200);
      expect(res.body.products.length).toEqual(1);
      expect(res.body.products[0].name).toEqual('Test Headset');
    });
  });
});
