const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const AuthService = require('./services/authService');
const qrRoutes = require('./routes/qr');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize auth service
const authService = new AuthService();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Blockchain Supply Chain API',
    version: '1.0.0',
    status: 'running',
    features: [
      'JWT Authentication',
      'MongoDB Integration',
      'Role-based Access Control',
      'Secure Password Hashing',
      'Account Lockout Protection'
    ]
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      database: 'connected',
      authentication: 'active'
    }
  });
});

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);
    
    if (result.success) {
      res.status(201).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser(email, password);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(401).json(result);
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
});

// Protected routes
app.get('/api/auth/profile', authService.createAuthMiddleware(), async (req, res) => {
  try {
    res.json({
      success: true,
      data: req.user
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message
    });
  }
});

app.put('/api/auth/profile', authService.createAuthMiddleware(), async (req, res) => {
  try {
    const result = await authService.updateUser(req.user._id, req.body);
    res.json(result);
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
});

// Role-based test routes
app.get('/api/farmer/dashboard', authService.createAuthMiddleware('FARMER'), (req, res) => {
  res.json({
    success: true,
    message: 'Farmer dashboard access granted',
    data: {
      role: req.user.role,
      permissions: ['register_batches', 'view_own_batches', 'update_batch_status']
    }
  });
});

app.get('/api/wholesaler/dashboard', authService.createAuthMiddleware('WHOLESALER'), (req, res) => {
  res.json({
    success: true,
    message: 'Wholesaler dashboard access granted',
    data: {
      role: req.user.role,
      permissions: ['set_pricing', 'view_all_batches', 'manage_supply_chain']
    }
  });
});

app.get('/api/retailer/dashboard', authService.createAuthMiddleware('RETAILER'), (req, res) => {
  res.json({
    success: true,
    message: 'Retailer dashboard access granted',
    data: {
      role: req.user.role,
      permissions: ['view_products', 'scan_qr_codes', 'manage_inventory']
    }
  });
});

app.get('/api/consumer/dashboard', authService.createAuthMiddleware('CONSUMER'), (req, res) => {
  res.json({
    success: true,
    message: 'Consumer dashboard access granted',
    data: {
      role: req.user.role,
      permissions: ['scan_qr_codes', 'view_product_journey', 'track_transparency']
    }
  });
});

// QR Code routes
app.use('/api/qr', qrRoutes);

// Test authentication
app.get('/api/test-auth', authService.createAuthMiddleware(), (req, res) => {
  res.json({
    success: true,
    message: 'Authentication successful',
    user: {
      id: req.user._id,
      email: req.user.email,
      name: req.user.name,
      role: req.user.role
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
async function startServer() {
  try {
    console.log('🚀 Starting Authentication Server...');

    // Initialize auth service
    const authConnected = await authService.initialize();
    if (authConnected) {
      console.log('✅ AuthService: MongoDB connected successfully!');
    } else {
      console.log('⚠️ AuthService: MongoDB connection failed');
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🌐 Authentication Server running on port ${PORT}`);
      console.log(`🔐 JWT Secret: ${process.env.JWT_SECRET ? 'Set' : 'Using default'}`);
      console.log(`🗄️ MongoDB: ${authConnected ? 'Connected' : 'Disconnected'}`);
      console.log(`📡 Health check: http://localhost:${PORT}/health`);
      console.log(`📡 Network access: http://10.149.248.186:${PORT}/health`);
      console.log(`🔑 Auth endpoints:`);
      console.log(`  - POST /api/auth/register`);
      console.log(`  - POST /api/auth/login`);
      console.log(`  - GET /api/auth/profile`);
      console.log(`  - GET /api/test-auth`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
