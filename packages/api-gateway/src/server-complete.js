const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Import services
const BlockchainService = require('./services/blockchainService');
const DatabaseService = require('./services/databaseService');
const AuthService = require('./services/authService');
const QRService = require('./services/qrService');
const IPFSService = require('./services/ipfsService');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize services
const blockchainService = new BlockchainService();
const databaseService = new DatabaseService();
const authService = new AuthService();
const qrService = new QRService();
const ipfsService = new IPFSService();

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
    services: {
      blockchain: blockchainService.isBlockchainConnected() ? 'connected' : 'disconnected',
      database: databaseService.isDatabaseConnected() ? 'connected' : 'disconnected',
      ipfs: ipfsService.isIPFSConnected() ? 'connected' : 'disconnected'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      blockchain: blockchainService.isBlockchainConnected() ? 'connected' : 'disconnected',
      database: databaseService.isDatabaseConnected() ? 'connected' : 'disconnected',
      ipfs: ipfsService.isIPFSConnected() ? 'connected' : 'disconnected'
    }
  });
});

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, role, walletAddress } = req.body;

    if (!email || !password || !name || !role) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: email, password, name, role'
      });
    }

    // Hash password
    const hashedPassword = await authService.hashPassword(password);

    // Create user in database
    const userData = {
      email,
      password: hashedPassword,
      name,
      role,
      walletAddress,
      isVerified: false,
      createdAt: new Date()
    };

    const result = await databaseService.createUser(userData);
    const session = authService.createSession(result.data);

    res.json({
      success: true,
      message: 'User registered successfully',
      data: session
    });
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

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Get user from database
    const userResult = await databaseService.getUserByEmail(email);
    if (!userResult.data) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Verify password
    const isValidPassword = await authService.verifyPassword(password, userResult.data.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const session = authService.createSession(userResult.data);

    res.json({
      success: true,
      message: 'Login successful',
      data: session
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
});

// Blockchain batch routes
app.get('/api/batches', async (req, res) => {
  try {
    if (!blockchainService.isBlockchainConnected()) {
      await blockchainService.initialize();
    }

    const result = await blockchainService.getTotalBatches();
    const totalBatches = parseInt(result.data.totalBatches);

    const batches = [];
    for (let i = 1; i <= totalBatches; i++) {
      try {
        const batchResult = await blockchainService.getBatch(i);
        batches.push(batchResult.data);
      } catch (error) {
        console.log(`Batch ${i} not found or error:`, error.message);
      }
    }

    res.json({ success: true, data: batches });
  } catch (error) {
    console.error('Error fetching batches:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batches from blockchain',
      error: error.message
    });
  }
});

app.get('/api/batches/:id', async (req, res) => {
  try {
    if (!blockchainService.isBlockchainConnected()) {
      await blockchainService.initialize();
    }

    const batchId = parseInt(req.params.id);
    const result = await blockchainService.getBatch(batchId);

    res.json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error fetching batch:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batch from blockchain',
      error: error.message
    });
  }
});

app.post('/api/batches', authService.createAuthMiddleware('FARMER'), async (req, res) => {
  try {
    if (!blockchainService.isBlockchainConnected()) {
      await blockchainService.initialize();
    }

    const { produceType, quantity, harvestDate, location, qualityGrade, ipfsHash } = req.body;

    if (!produceType || !quantity || !harvestDate || !location || !qualityGrade) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: produceType, quantity, harvestDate, location, qualityGrade'
      });
    }

    const batchData = {
      produceType,
      quantity: parseInt(quantity),
      harvestDate: Math.floor(new Date(harvestDate).getTime() / 1000),
      location,
      qualityGrade,
      ipfsHash: ipfsHash || 'QmDefaultHash'
    };

    // Register on blockchain
    const blockchainResult = await blockchainService.registerBatch(batchData);

    // Store in database
    const dbResult = await databaseService.createBatch({
      ...batchData,
      batchId: blockchainResult.batchId,
      farmer: req.user.userId,
      status: 'REGISTERED'
    });

    res.json({
      success: true,
      message: 'Batch registered successfully on blockchain and database',
      data: {
        blockchain: blockchainResult,
        database: dbResult.data
      }
    });
  } catch (error) {
    console.error('Error registering batch:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register batch',
      error: error.message
    });
  }
});

// Product Journey routes (for consumers)
app.get('/api/batches/:id/journey', async (req, res) => {
  try {
    if (!blockchainService.isBlockchainConnected()) {
      await blockchainService.initialize();
    }

    const batchId = parseInt(req.params.id);
    const result = await blockchainService.getProductJourney(batchId);

    res.json({ success: true, data: result.data });
  } catch (error) {
    console.error('Error fetching product journey:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product journey',
      error: error.message
    });
  }
});

// Batch pricing routes
app.get('/api/batches/:id/pricing', async (req, res) => {
  try {
    if (!blockchainService.isBlockchainConnected()) {
      await blockchainService.initialize();
    }

    const batchId = parseInt(req.params.id);
    const result = await blockchainService.getBatchPrice(batchId);

    res.json({ success: true, data: { price: result.data } });
  } catch (error) {
    console.error('Error fetching batch pricing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batch pricing',
      error: error.message
    });
  }
});

app.post('/api/batches/:id/pricing', authService.createAuthMiddleware('WHOLESALER'), async (req, res) => {
  try {
    if (!blockchainService.isBlockchainConnected()) {
      await blockchainService.initialize();
    }

    const batchId = parseInt(req.params.id);
    const { farmGatePrice, wholesalePrice, retailPrice, transportCost } = req.body;

    if (!farmGatePrice || !wholesalePrice || !retailPrice) {
      return res.status(400).json({
        success: false,
        message: 'Missing required pricing fields'
      });
    }

    const result = await blockchainService.setBatchPrice(batchId, retailPrice);

    res.json({
      success: true,
      message: 'Batch pricing set successfully',
      data: result.data
    });
  } catch (error) {
    console.error('Error setting batch pricing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to set batch pricing',
      error: error.message
    });
  }
});

// Analytics routes
app.get('/api/analytics/pricing-trends', async (req, res) => {
  try {
    // Mock data for now - in production, fetch from blockchain
    const mockData = [
      { date: '2024-01-01', farmGate: 100, wholesale: 150, retail: 200 },
      { date: '2024-01-02', farmGate: 105, wholesale: 155, retail: 205 },
      { date: '2024-01-03', farmGate: 110, wholesale: 160, retail: 210 },
      { date: '2024-01-04', farmGate: 108, wholesale: 158, retail: 208 },
      { date: '2024-01-05', farmGate: 115, wholesale: 165, retail: 215 }
    ];

    res.json({ success: true, data: mockData });
  } catch (error) {
    console.error('Error fetching pricing trends:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pricing trends',
      error: error.message
    });
  }
});

app.get('/api/analytics/supply-chain-status', async (req, res) => {
  try {
    const mockData = [
      { status: 'REGISTERED', count: 15 },
      { status: 'IN_TRANSIT', count: 8 },
      { status: 'AT_WHOLESALER', count: 12 },
      { status: 'AT_RETAILER', count: 20 },
      { status: 'SOLD_TO_CONSUMER', count: 35 }
    ];

    res.json({ success: true, data: mockData });
  } catch (error) {
    console.error('Error fetching supply chain status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch supply chain status',
      error: error.message
    });
  }
});

app.get('/api/analytics/quality-distribution', async (req, res) => {
  try {
    const mockData = [
      { name: 'Grade A', value: 45 },
      { name: 'Grade B', value: 30 },
      { name: 'Grade C', value: 20 },
      { name: 'Organic', value: 5 }
    ];

    res.json({ success: true, data: mockData });
  } catch (error) {
    console.error('Error fetching quality distribution:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quality distribution',
      error: error.message
    });
  }
});

// QR Code routes
app.post('/api/qr/generate', async (req, res) => {
  try {
    const { batchData, options } = req.body;
    if (!batchData) {
      return res.status(400).json({ success: false, message: 'Batch data is required' });
    }
    const result = await qrService.generateBatchQR(batchData, options);
    res.status(200).json(result);
  } catch (error) {
    console.error('API Error generating batch QR:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/qr/scan', async (req, res) => {
  try {
    const { qrData } = req.body;
    if (!qrData) {
      return res.status(400).json({ success: false, message: 'QR data is required' });
    }
    const result = await qrService.scanQRCode(qrData);
    res.status(200).json(result);
  } catch (error) {
    console.error('API Error scanning QR:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// IPFS routes
app.post('/api/ipfs/upload', async (req, res) => {
  try {
    const { data, type } = req.body;

    if (!data || !type) {
      return res.status(400).json({
        success: false,
        message: 'Data and type are required'
      });
    }

    let result;
    if (type === 'json') {
      result = await ipfsService.uploadJSON(data);
    } else if (type === 'buffer') {
      result = await ipfsService.uploadBuffer(Buffer.from(data, 'base64'));
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid type. Use "json" or "buffer"'
      });
    }

    res.json({
      success: true,
      message: 'File uploaded to IPFS successfully',
      data: result.data
    });
  } catch (error) {
    console.error('IPFS upload error:', error);
    res.status(500).json({
      success: false,
      message: 'IPFS upload failed',
      error: error.message
    });
  }
});

app.get('/api/ipfs/:hash', async (req, res) => {
  try {
    const { hash } = req.params;
    const result = await ipfsService.getFileInfo(hash);

    res.json({
      success: true,
      data: result.data
    });
  } catch (error) {
    console.error('IPFS file info error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get file info',
      error: error.message
    });
  }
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

// Initialize all services on startup
async function startServer() {
  try {
    console.log('🚀 Starting Complete Blockchain Supply Chain API...');

    // Initialize blockchain connection
    const blockchainConnected = await blockchainService.initialize();
    if (blockchainConnected) {
      console.log('✅ Blockchain connected successfully!');
    } else {
      console.log('⚠️ Blockchain connection failed, using fallback mode');
    }

    // Initialize database connection
    const databaseConnected = await databaseService.initialize();
    if (databaseConnected) {
      console.log('✅ Database connected successfully!');
    } else {
      console.log('⚠️ Database connection failed, using blockchain only mode');
    }

    // Initialize IPFS connection
    const ipfsConnected = await ipfsService.initialize();
    if (ipfsConnected) {
      console.log('✅ IPFS connected successfully!');
    } else {
      console.log('⚠️ IPFS connection failed, using fallback mode');
    }

    app.listen(PORT, () => {
      console.log(`🌐 API Server running on port ${PORT}`);
      console.log(`🔗 Blockchain: ${blockchainService.isBlockchainConnected() ? 'Connected' : 'Disconnected'}`);
      console.log(`🗄️ Database: ${databaseService.isDatabaseConnected() ? 'Connected' : 'Disconnected'}`);
      console.log(`🌐 IPFS: ${ipfsService.isIPFSConnected() ? 'Connected' : 'Disconnected'}`);
      console.log(`📡 Health check: http://localhost:${PORT}/health`);
      console.log(`📋 API docs: http://localhost:${PORT}/`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
