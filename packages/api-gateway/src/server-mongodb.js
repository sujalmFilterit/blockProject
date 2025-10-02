const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB connection
let db = null;
let isConnected = false;

// Initialize MongoDB connection
async function connectToMongoDB() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/supplychain';
    const client = new MongoClient(mongoUri);
    
    await client.connect();
    db = client.db('supplychain');
    isConnected = true;
    
    console.log('✅ MongoDB connected successfully!');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    isConnected = false;
    return false;
  }
}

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
      database: isConnected ? 'connected' : 'disconnected'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      database: isConnected ? 'connected' : 'disconnected'
    }
  });
});

// Create admin user endpoint
app.post('/api/admin/create-admin', async (req, res) => {
  try {
    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected'
      });
    }

    const usersCollection = db.collection('users');
    
    // Check if admin already exists
    const existingAdmin = await usersCollection.findOne({ email: 'admin@supplychain.com' });
    if (existingAdmin) {
      return res.json({
        success: true,
        message: 'Admin user already exists',
        data: existingAdmin
      });
    }

    // Create admin user
    const adminUser = {
      email: 'admin@supplychain.com',
      password: 'admin123',
      name: 'System Administrator',
      role: 'ADMIN',
      phone: '+1-555-0000',
      location: 'Global',
      walletAddress: '0x0000000000000000000000000000000000000000',
      permissions: ['ALL'],
      isAdmin: true,
      createdAt: new Date()
    };

    const result = await usersCollection.insertOne(adminUser);
    
    res.json({
      success: true,
      message: 'Admin user created successfully',
      data: {
        id: result.insertedId,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role
      }
    });
  } catch (error) {
    console.error('Error creating admin user:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating admin user',
      error: error.message
    });
  }
});

// Debug endpoint to check admin user
app.get('/api/admin/check-admin', async (req, res) => {
  try {
    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected'
      });
    }

    const usersCollection = db.collection('users');
    const adminUser = await usersCollection.findOne({ email: 'admin@supplychain.com' });
    
    if (adminUser) {
      res.json({
        success: true,
        message: 'Admin user found',
        data: {
          email: adminUser.email,
          name: adminUser.name,
          role: adminUser.role,
          exists: true
        }
      });
    } else {
      res.json({
        success: false,
        message: 'Admin user not found',
        data: { exists: false }
      });
    }
  } catch (error) {
    console.error('Error checking admin user:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking admin user',
      error: error.message
    });
  }
});

// Test MongoDB connection
app.get('/api/test-mongodb', async (req, res) => {
  try {
    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'MongoDB not connected'
      });
    }

    // Test database operations
    const usersCollection = db.collection('users');
    const testUser = {
      email: 'test@example.com',
      name: 'Test User',
      role: 'FARMER',
      createdAt: new Date()
    };

    // Insert test user
    const insertResult = await usersCollection.insertOne(testUser);
    
    // Find test user
    const findResult = await usersCollection.findOne({ email: 'test@example.com' });
    
    // Delete test user
    await usersCollection.deleteOne({ _id: insertResult.insertedId });

    res.json({
      success: true,
      message: 'MongoDB connection test successful',
      data: {
        insertId: insertResult.insertedId,
        foundUser: findResult,
        database: 'supplychain',
        collection: 'users'
      }
    });
  } catch (error) {
    console.error('MongoDB test error:', error);
    res.status(500).json({
      success: false,
      message: 'MongoDB test failed',
      error: error.message
    });
  }
});

// User registration endpoint
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, role, walletAddress } = req.body;

    if (!email || !password || !name || !role) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: email, password, name, role'
      });
    }

    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected'
      });
    }

    // Check if user already exists
    const usersCollection = db.collection('users');
    const existingUser = await usersCollection.findOne({ email });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Create user
    const userData = {
      email,
      password, // In production, hash this password
      name,
      role,
      walletAddress,
      isVerified: false,
      createdAt: new Date()
    };

    const result = await usersCollection.insertOne(userData);

    res.json({
      success: true,
      message: 'User registered successfully',
      data: {
        userId: result.insertedId,
        email: userData.email,
        name: userData.name,
        role: userData.role,
        token: 'mock-jwt-token' // In production, generate real JWT
      }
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

// User login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log(`🔐 Login attempt for email: ${email}`);

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected'
      });
    }

    // Find user
    const usersCollection = db.collection('users');
    const user = await usersCollection.findOne({ email });

    console.log(`👤 User lookup result:`, user ? `Found user with role: ${user.role}` : 'User not found');

    if (!user) {
      console.log(`❌ Login failed: User not found for email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // In production, verify hashed password
    if (user.password !== password) {
      console.log(`❌ Login failed: Password mismatch for email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    console.log(`✅ Login successful for user: ${user.name} (${user.role})`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        userId: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        token: 'mock-jwt-token' // In production, generate real JWT
      }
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

// Get all users
app.get('/api/users', async (req, res) => {
  try {
    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected'
      });
    }

    const usersCollection = db.collection('users');
    const users = await usersCollection.find({}).toArray();
    
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

// Batches endpoints
app.get('/api/batches', async (req, res) => {
  try {
    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected'
      });
    }

    const batchesCollection = db.collection('batches');
    const batches = await batchesCollection.find({}).toArray();

    res.json({
      success: true,
      data: batches
    });
  } catch (error) {
    console.error('Error fetching batches:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batches',
      error: error.message
    });
  }
});

app.get('/api/batches/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected'
      });
    }

    const batchesCollection = db.collection('batches');
    const batch = await batchesCollection.findOne({ batchId: id });

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found'
      });
    }

    res.json({
      success: true,
      data: batch
    });
  } catch (error) {
    console.error('Error fetching batch:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batch',
      error: error.message
    });
  }
});

app.get('/api/batches/:id/journey', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected'
      });
    }

    const batchesCollection = db.collection('batches');
    const batch = await batchesCollection.findOne({ batchId: id });

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found'
      });
    }

    // Return batch with journey/events
    res.json({
      success: true,
      data: {
        ...batch,
        events: batch.events || []
      }
    });
  } catch (error) {
    console.error('Error fetching batch journey:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batch journey',
      error: error.message
    });
  }
});

// QR Code endpoints
app.post('/api/qr/scan', async (req, res) => {
  try {
    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({
        success: false,
        message: 'QR data is required'
      });
    }

    // Parse QR data and return mock response for now
    let parsedData;
    try {
      parsedData = JSON.parse(qrData);
    } catch (parseError) {
      return res.status(400).json({
        success: false,
        message: 'Invalid QR code format'
      });
    }

    // Mock batch data for testing
    const mockBatch = {
      batchId: parsedData.batchId || 'BATCH001',
      produceType: parsedData.produceType || 'Organic Tomatoes',
      farmer: parsedData.farmer || 'John Doe',
      harvestDate: parsedData.harvestDate || new Date().toISOString(),
      qualityGrade: parsedData.qualityGrade || 'A',
      quantity: parsedData.quantity || '100',
      location: parsedData.location || 'Farm A, California',
      status: parsedData.status || 'REGISTERED',
      events: parsedData.events || [
        {
          id: 1,
          type: 'REGISTERED',
          description: 'Batch registered by farmer',
          timestamp: new Date().toISOString(),
          location: 'Farm A, California',
          actor: 'John Doe'
        }
      ]
    };

    res.json({
      success: true,
      data: {
        batch: mockBatch
      }
    });
  } catch (error) {
    console.error('Error processing QR scan:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process QR code',
      error: error.message
    });
  }
});

// Create new batch endpoint
app.post('/api/batches', async (req, res) => {
  try {
    const batchData = req.body;

    if (!isConnected) {
      return res.status(500).json({
        success: false,
        message: 'Database not connected'
      });
    }

    const batchesCollection = db.collection('batches');
    
    // Add timestamp and default values
    const newBatch = {
      ...batchData,
      createdAt: new Date(),
      status: 'REGISTERED',
      events: [
        {
          id: 1,
          type: 'REGISTERED',
          description: 'Batch registered by farmer',
          timestamp: new Date().toISOString(),
          location: batchData.location || 'Farm',
          actor: batchData.farmer || 'Farmer'
        }
      ]
    };

    const result = await batchesCollection.insertOne(newBatch);

    res.json({
      success: true,
      message: 'Batch created successfully',
      data: {
        batchId: newBatch.batchId,
        id: result.insertedId
      }
    });
  } catch (error) {
    console.error('Error creating batch:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create batch',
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

// Add sample data function
async function addSampleData() {
  try {
    if (!isConnected) return;

    // Check if we already have data
    const batchesCollection = db.collection('batches');
    const usersCollection = db.collection('users');
    const existingBatches = await batchesCollection.countDocuments();
    const existingUsers = await usersCollection.countDocuments();
    
    // Always ensure admin user exists
    const existingAdmin = await usersCollection.findOne({ email: 'admin@supplychain.com' });
    if (!existingAdmin) {
      console.log('🔧 Creating admin user...');
      const adminUser = {
        email: 'admin@supplychain.com',
        password: 'admin123',
        name: 'System Administrator',
        role: 'ADMIN',
        phone: '+1-555-0000',
        location: 'Global',
        walletAddress: '0x0000000000000000000000000000000000000000',
        permissions: ['ALL'],
        isAdmin: true,
        createdAt: new Date()
      };
      await usersCollection.insertOne(adminUser);
      console.log('✅ Admin user created successfully!');
    } else {
      console.log('✅ Admin user already exists');
    }
    
    if (existingBatches > 0 && existingUsers > 0) {
      console.log('📊 Sample data already exists, skipping...');
      return;
    }

    // Add test users if they don't exist
    if (existingUsers === 0) {
      const testUsers = [
        {
          email: 'farmer@test.com',
          password: 'password123',
          name: 'John Farmer',
          role: 'FARMER',
          phone: '+1-555-0101',
          location: 'California, USA',
          walletAddress: '0x1234567890123456789012345678901234567890',
          createdAt: new Date()
        },
        {
          email: 'wholesaler@test.com',
          password: 'password123',
          name: 'Green Valley Co.',
          role: 'WHOLESALER',
          phone: '+1-555-0102',
          location: 'Oregon, USA',
          walletAddress: '0x2345678901234567890123456789012345678901',
          createdAt: new Date()
        },
        {
          email: 'retailer@test.com',
          password: 'password123',
          name: 'Fresh Market Store',
          role: 'RETAILER',
          phone: '+1-555-0103',
          location: 'Washington, USA',
          walletAddress: '0x3456789012345678901234567890123456789012',
          createdAt: new Date()
        },
        {
          email: 'consumer@test.com',
          password: 'password123',
          name: 'Sarah Consumer',
          role: 'CONSUMER',
          phone: '+1-555-0104',
          location: 'California, USA',
          walletAddress: '0x4567890123456789012345678901234567890123',
          createdAt: new Date()
        },
        {
          email: 'admin@supplychain.com',
          password: 'admin123',
          name: 'System Administrator',
          role: 'ADMIN',
          phone: '+1-555-0000',
          location: 'Global',
          walletAddress: '0x0000000000000000000000000000000000000000',
          permissions: ['ALL'],
          isAdmin: true,
          createdAt: new Date()
        }
      ];

      await usersCollection.insertMany(testUsers);
      console.log('👥 Test users added successfully!');
    }

    // Add sample batches
    const sampleBatches = [
      {
        batchId: 'BATCH001',
        produceType: 'Organic Tomatoes',
        farmer: 'John Doe',
        harvestDate: new Date('2024-01-15T10:00:00Z'),
        qualityGrade: 'A',
        quantity: '100',
        location: 'Farm A, California',
        status: 'REGISTERED',
        events: [
          {
            id: 1,
            type: 'REGISTERED',
            description: 'Batch registered by farmer',
            timestamp: new Date('2024-01-15T10:00:00Z'),
            location: 'Farm A, California',
            actor: 'John Doe'
          }
        ],
        createdAt: new Date('2024-01-15T10:00:00Z')
      },
      {
        batchId: 'BATCH002',
        produceType: 'Organic Lettuce',
        farmer: 'Jane Smith',
        harvestDate: new Date('2024-01-16T08:00:00Z'),
        qualityGrade: 'B',
        quantity: '75',
        location: 'Farm B, Oregon',
        status: 'IN_TRANSIT',
        events: [
          {
            id: 1,
            type: 'REGISTERED',
            description: 'Batch registered by farmer',
            timestamp: new Date('2024-01-16T08:00:00Z'),
            location: 'Farm B, Oregon',
            actor: 'Jane Smith'
          },
          {
            id: 2,
            type: 'IN_TRANSIT',
            description: 'Batch picked up for transport',
            timestamp: new Date('2024-01-16T14:00:00Z'),
            location: 'Transport Hub, Oregon',
            actor: 'Transport Co.'
          }
        ],
        createdAt: new Date('2024-01-16T08:00:00Z')
      }
    ];

    if (existingBatches === 0) {
      await batchesCollection.insertMany(sampleBatches);
      console.log('📊 Sample batches added successfully!');
    }
    
    console.log('📊 Sample data setup completed!');
  } catch (error) {
    console.error('❌ Error adding sample data:', error);
  }
}

// Start server
async function startServer() {
  try {
    console.log('🚀 Starting MongoDB Test Server...');

    // Connect to MongoDB
    const mongoConnected = await connectToMongoDB();
    
    if (mongoConnected) {
      console.log('✅ MongoDB connected successfully!');
      
      // Add sample data if collections are empty
      await addSampleData();
    } else {
      console.log('⚠️ MongoDB connection failed, but server will continue');
    }

    app.listen(PORT, () => {
      console.log(`🌐 API Server running on port ${PORT}`);
      console.log(`🗄️ Database: ${isConnected ? 'Connected' : 'Disconnected'}`);
      console.log(`📡 Health check: http://localhost:${PORT}/health`);
      console.log(`🧪 MongoDB test: http://localhost:${PORT}/api/test-mongodb`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
