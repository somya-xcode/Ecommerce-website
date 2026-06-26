const jwt = require('jsonwebtoken');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'ecommerce_secret_jwt_key_987654321', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please enter all fields');
    }

    if (global.isMockDb) {
      const userExists = global.mockUsers.find((u) => u.email === email.toLowerCase());
      if (userExists) {
        res.status(400);
        throw new Error('User already exists');
      }

      const mockId = `mock_user_${Date.now()}`;
      const newUser = {
        _id: mockId,
        name,
        email: email.toLowerCase(),
        password, // stored plain text for simplicity in mock
        role: 'user',
        createdAt: new Date(),
      };
      
      global.mockUsers.push(newUser);

      return res.status(201).json({
        token: generateToken(mockId),
        user: {
          id: mockId,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please enter email and password');
    }

    if (global.isMockDb) {
      const user = global.mockUsers.find((u) => u.email === email.toLowerCase());
      
      // Let's support both mock password comparison and direct matches
      if (user && (user.password === password || (await bcrypt.compare(password, user.password).catch(() => false)))) {
        return res.json({
          token: generateToken(user._id),
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        });
      } else {
        res.status(401);
        throw new Error('Invalid email or password');
      }
    }

    const user = await User.findOne({ email });
    if (user && (await user.comparePassword(password))) {
      res.json({
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    res.json({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  getMe,
};
