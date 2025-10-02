const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MongoClient } = require('mongodb');

class AuthService {
  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
    this.jwtExpiry = process.env.JWT_EXPIRY || '24h';
    this.mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/supplychain';
    this.client = null;
    this.db = null;
  }

  // Initialize MongoDB connection
  async initialize() {
    try {
      this.client = new MongoClient(this.mongoUri);
      await this.client.connect();
      this.db = this.client.db('supplychain');
      console.log('✅ AuthService: MongoDB connected');
      return true;
    } catch (error) {
      console.error('❌ AuthService: MongoDB connection failed:', error);
      return false;
    }
  }

  // Hash password
  async hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  // Verify password
  async verifyPassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }

  // Generate JWT token
  generateToken(user) {
    const payload = {
      userId: user._id,
      email: user.email,
      role: user.role,
      name: user.name
    };
    
    return jwt.sign(payload, this.jwtSecret, { 
      expiresIn: this.jwtExpiry,
      issuer: 'supply-chain-api',
      audience: 'supply-chain-app'
    });
  }

  // Verify JWT token
  verifyToken(token) {
    try {
      return jwt.verify(token, this.jwtSecret);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  // Create user session
  createSession(user) {
    const token = this.generateToken(user);
    return {
      user: {
        userId: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        walletAddress: user.walletAddress,
        isVerified: user.isVerified
      },
      token,
      expiresIn: this.jwtExpiry
    };
  }

  // Register new user
  async registerUser(userData) {
    try {
      if (!this.db) {
        throw new Error('Database not connected');
      }

      const { email, password, name, role, walletAddress } = userData;

      // Validate required fields
      if (!email || !password || !name || !role) {
        throw new Error('Missing required fields: email, password, name, role');
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('Invalid email format');
      }

      // Validate password strength
      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }

      // Validate role
      const validRoles = ['FARMER', 'WHOLESALER', 'RETAILER', 'CONSUMER', 'GOVERNMENT', 'ADMIN'];
      if (!validRoles.includes(role)) {
        throw new Error('Invalid role. Must be one of: ' + validRoles.join(', '));
      }

      const usersCollection = this.db.collection('users');

      // Check if user already exists
      const existingUser = await usersCollection.findOne({ email });
      if (existingUser) {
        throw new Error('User already exists with this email');
      }

      // Hash password
      const hashedPassword = await this.hashPassword(password);

      // Create user document
      const newUser = {
        email,
        password: hashedPassword,
        name,
        role,
        walletAddress: walletAddress || null,
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastLogin: null,
        loginAttempts: 0,
        isLocked: false,
        lockUntil: null
      };

      // Insert user
      const result = await usersCollection.insertOne(newUser);
      newUser._id = result.insertedId;

      // Create session
      const session = this.createSession(newUser);

      return {
        success: true,
        message: 'User registered successfully',
        data: session
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.message
      };
    }
  }

  // Login user
  async loginUser(email, password) {
    try {
      if (!this.db) {
        throw new Error('Database not connected');
      }

      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      const usersCollection = this.db.collection('users');

      // Find user
      const user = await usersCollection.findOne({ email });
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Check if account is locked
      if (user.isLocked && user.lockUntil > new Date()) {
        throw new Error('Account is temporarily locked due to too many failed login attempts');
      }

      // Verify password
      const isValidPassword = await this.verifyPassword(password, user.password);
      if (!isValidPassword) {
        // Increment login attempts
        await usersCollection.updateOne(
          { _id: user._id },
          { 
            $inc: { loginAttempts: 1 },
            $set: { updatedAt: new Date() }
          }
        );

        // Lock account after 5 failed attempts
        if (user.loginAttempts + 1 >= 5) {
          const lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
          await usersCollection.updateOne(
            { _id: user._id },
            { 
              $set: { 
                isLocked: true, 
                lockUntil: lockUntil,
                updatedAt: new Date()
              }
            }
          );
        }

        throw new Error('Invalid credentials');
      }

      // Reset login attempts on successful login
      await usersCollection.updateOne(
        { _id: user._id },
        { 
          $set: { 
            lastLogin: new Date(),
            loginAttempts: 0,
            isLocked: false,
            lockUntil: null,
            updatedAt: new Date()
          }
        }
      );

      // Create session
      const session = this.createSession(user);

      return {
        success: true,
        message: 'Login successful',
        data: session
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.message
      };
    }
  }

  // Get user by ID
  async getUserById(userId) {
    try {
      if (!this.db) {
        throw new Error('Database not connected');
      }

      const usersCollection = this.db.collection('users');
      const user = await usersCollection.findOne({ _id: userId });
      
      if (!user) {
        throw new Error('User not found');
      }

      // Remove password from response
      delete user.password;
      return user;
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.message
      };
    }
  }

  // Update user profile
  async updateUser(userId, updateData) {
    try {
      if (!this.db) {
        throw new Error('Database not connected');
      }

      const usersCollection = this.db.collection('users');
      
      // Remove sensitive fields from update data
      delete updateData.password;
      delete updateData._id;
      
      updateData.updatedAt = new Date();

      const result = await usersCollection.updateOne(
        { _id: userId },
        { $set: updateData }
      );

      if (result.matchedCount === 0) {
        throw new Error('User not found');
      }

      return {
        success: true,
        message: 'User updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.message
      };
    }
  }

  // Create authentication middleware
  createAuthMiddleware(requiredRole = null) {
    return async (req, res, next) => {
      try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return res.status(401).json({
            success: false,
            message: 'Access token required'
          });
        }

        const token = authHeader.substring(7);
        const decoded = this.verifyToken(token);

        // Get user from database
        const userResult = await this.getUserById(decoded.userId);
        if (!userResult.success) {
          return res.status(401).json({
            success: false,
            message: 'Invalid token'
          });
        }

        // Check role if required
        if (requiredRole && userResult.data.role !== requiredRole) {
          return res.status(403).json({
            success: false,
            message: `Access denied. Required role: ${requiredRole}`
          });
        }

        req.user = userResult.data;
        next();
      } catch (error) {
        return res.status(401).json({
          success: false,
          message: 'Invalid or expired token'
        });
      }
    };
  }

  // Close database connection
  async close() {
    if (this.client) {
      await this.client.close();
    }
  }
}

module.exports = AuthService;