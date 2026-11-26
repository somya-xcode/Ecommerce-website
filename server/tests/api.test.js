const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const bcrypt = require('bcryptjs');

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
    global.mockWishlists = [];
    global.mockCarts = [];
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
          password: await bcrypt.hash('securepassword123', 10),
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

  describe('Order Routes', () => {
    it('calculates COD totals from catalog prices and ignores client prices', async () => {
      global.mockProducts.push({
        _id: 'mock_order_product',
        name: 'Test Product',
        price: 150,
        images: ['/uploads/test.webp'],
        stock: 5,
      });
      const auth = await request(app).post('/api/auth/signup').send({
        name: 'Order Tester',
        email: 'order@example.com',
        password: 'securepassword123',
      });

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${auth.body.token}`)
        .send({
          items: [{ product: 'mock_order_product', quantity: 2, price: 1 }],
          shippingAddress: {
            street: '12 Market Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            postalCode: '560001',
            country: 'India',
          },
          totalAmount: 2,
          paymentMethod: 'cod',
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.subtotal).toBe(300);
      expect(response.body.deliveryFee).toBe(99);
      expect(response.body.totalAmount).toBe(399);
      expect(response.body.paymentStatus).toBe('pending');
      expect(global.mockProducts[0].stock).toBe(3);
    });

    it('rejects orders that exceed available stock', async () => {
      global.mockProducts.push({
        _id: 'mock_low_stock_product',
        name: 'Low Stock Product',
        price: 1200,
        images: [],
        stock: 1,
      });
      const auth = await request(app).post('/api/auth/signup').send({
        name: 'Stock Tester',
        email: 'stock@example.com',
        password: 'securepassword123',
      });

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${auth.body.token}`)
        .send({
          items: [{ product: 'mock_low_stock_product', quantity: 2 }],
          shippingAddress: {
            street: '12 Market Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            postalCode: '560001',
            country: 'India',
          },
          paymentMethod: 'cod',
        });

      expect(response.statusCode).toBe(409);
      expect(global.mockProducts[0].stock).toBe(1);
    });

    it('does not allow clients to mark an unverified online payment as paid', async () => {
      const auth = await request(app).post('/api/auth/signup').send({
        name: 'Payment Tester',
        email: 'payment@example.com',
        password: 'securepassword123',
      });

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${auth.body.token}`)
        .send({ paymentMethod: 'razorpay', paymentStatus: 'paid', totalAmount: 1 });

      expect(response.statusCode).toBe(400);
      expect(global.mockOrders).toHaveLength(0);
    });
  });

  describe('Wishlist Routes', () => {
    it('saves, retrieves, and removes products for the authenticated customer', async () => {
      global.mockProducts.push({
        _id: 'mock_wishlist_product',
        name: 'Saved Product',
        description: 'A saved test item',
        price: 799,
        category: 'Accessories',
        images: ['/uploads/saved.webp'],
        stock: 3,
      });
      const auth = await request(app).post('/api/auth/signup').send({
        name: 'Wishlist Tester',
        email: 'wishlist@example.com',
        password: 'securepassword123',
      });
      const client = request(app);
      const saved = await client
        .post('/api/wishlist')
        .set('Authorization', `Bearer ${auth.body.token}`)
        .send({ productId: 'mock_wishlist_product' });
      const listed = await client
        .get('/api/wishlist')
        .set('Authorization', `Bearer ${auth.body.token}`);
      const removed = await client
        .delete('/api/wishlist/mock_wishlist_product')
        .set('Authorization', `Bearer ${auth.body.token}`);

      expect(saved.statusCode).toBe(201);
      expect(listed.body.products.map((product) => product._id)).toContain('mock_wishlist_product');
      expect(removed.body.products).toHaveLength(0);
    });
  });

  describe('Cart Routes', () => {
    it('persists cart quantities on the server and enforces stock', async () => {
      global.mockProducts.push({
        _id: 'mock_cart_product',
        name: 'Cart Product',
        description: 'A cart test item',
        price: 1299,
        category: 'Accessories',
        images: ['/uploads/cart.webp'],
        stock: 3,
      });
      const auth = await request(app).post('/api/auth/signup').send({
        name: 'Cart Tester',
        email: 'cart@example.com',
        password: 'securepassword123',
      });
      const client = request(app);
      const headers = { Authorization: `Bearer ${auth.body.token}` };
      const added = await client
        .post('/api/cart')
        .set(headers)
        .send({ productId: 'mock_cart_product', quantity: 2 });
      const overStock = await client
        .post('/api/cart')
        .set(headers)
        .send({ productId: 'mock_cart_product', quantity: 2 });
      const updated = await client
        .put('/api/cart/mock_cart_product')
        .set(headers)
        .send({ quantity: 1 });

      expect(added.statusCode).toBe(201);
      expect(added.body.items[0].price).toBe(1299);
      expect(overStock.statusCode).toBe(409);
      expect(updated.body.items[0].quantity).toBe(1);
    });
  });
});
