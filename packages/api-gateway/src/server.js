const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const BlockchainService = require('./services/blockchainService');
const AuthService = require('./services/authService');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize services
const blockchainService = new BlockchainService();
const authService = new AuthService();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Import routes
const qrRoutes = require('./routes/qr');

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Blockchain Supply Chain API',
    version: '1.0.0',
    status: 'running'
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Mock API routes
app.get('/api/batches', (req, res) => {
  const mockBatches = [
    {
      id: 1,
      batchId: 'BCH001',
      produceType: 'Tomatoes',
      quantity: 1000,
      status: 'REGISTERED',
      harvestDate: '2024-01-15',
      location: 'Farm A, California',
      qualityGrade: 'A',
      createdAt: '2024-01-15T10:00:00Z'
    },
    {
      id: 2,
      batchId: 'BCH002',
      produceType: 'Wheat',
      quantity: 2000,
      status: 'IN_TRANSIT',
      harvestDate: '2024-01-10',
      location: 'Transport Hub',
      qualityGrade: 'B',
      createdAt: '2024-01-10T08:00:00Z'
    }
  ];
  
  res.json({
    success: true,
    data: mockBatches
  });
});

app.get('/api/batches/:id', (req, res) => {
  const batchId = req.params.id;
  const mockBatch = {
    id: parseInt(batchId),
    batchId: 'BCH001',
    produceType: 'Tomatoes',
    quantity: 1000,
    status: 'IN_TRANSIT',
    harvestDate: '2024-01-15',
    location: 'Transport Hub, California',
    qualityGrade: 'A',
    farmer: 'John Doe',
    pricing: {
      farmGatePrice: 2.50,
      wholesalePrice: 3.20,
      retailPrice: 4.50,
      currency: 'USD'
    },
    events: [
      {
        id: 1,
        type: 'REGISTERED',
        description: 'Batch registered by farmer',
        timestamp: '2024-01-15T10:00:00Z',
        location: 'Farm A, California',
        actor: 'John Doe'
      },
      {
        id: 2,
        type: 'IN_TRANSIT',
        description: 'Batch picked up for transport',
        timestamp: '2024-01-16T08:00:00Z',
        location: 'Transport Hub, California',
        actor: 'Transport Co.'
      }
    ]
  };
  
  res.json({
    success: true,
    data: mockBatch
  });
});

app.post('/api/batches', (req, res) => {
  const { produceType, quantity, harvestDate, location, qualityGrade } = req.body;
  
  const newBatch = {
    id: Math.floor(Math.random() * 1000) + 1,
    batchId: `BCH${String(Math.floor(Math.random() * 1000) + 1).padStart(3, '0')}`,
    produceType,
    quantity,
    status: 'REGISTERED',
    harvestDate,
    location,
    qualityGrade,
    createdAt: new Date().toISOString()
  };
  
  res.status(201).json({
    success: true,
    data: newBatch,
    message: 'Batch created successfully'
  });
});

// QR Code routes
app.use('/api/qr', qrRoutes);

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
app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 API docs: http://localhost:${PORT}/api/batches`);
});
