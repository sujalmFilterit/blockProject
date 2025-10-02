const { MongoClient } = require('mongodb');

class DatabaseService {
  constructor() {
    this.client = null;
    this.db = null;
    this.isConnected = false;
  }

  async initialize() {
    try {
      console.log('🗄️ Initializing database connection...');
      
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/supplychain';
      this.client = new MongoClient(mongoUri);
      
      await this.client.connect();
      this.db = this.client.db('supplychain');
      
      // Create collections with indexes
      await this.createCollections();
      
      this.isConnected = true;
      console.log('✅ Database connected successfully!');
      return true;
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      this.isConnected = false;
      return false;
    }
  }

  async createCollections() {
    try {
      // Users collection
      await this.db.collection('users').createIndex({ email: 1 }, { unique: true });
      await this.db.collection('users').createIndex({ walletAddress: 1 }, { unique: true, sparse: true });
      
      // Batches collection
      await this.db.collection('batches').createIndex({ batchId: 1 }, { unique: true });
      await this.db.collection('batches').createIndex({ farmer: 1 });
      await this.db.collection('batches').createIndex({ produceType: 1 });
      await this.db.collection('batches').createIndex({ status: 1 });
      await this.db.collection('batches').createIndex({ createdAt: -1 });
      
      // Events collection
      await this.db.collection('events').createIndex({ batchId: 1 });
      await this.db.collection('events').createIndex({ eventId: 1 }, { unique: true });
      await this.db.collection('events').createIndex({ timestamp: -1 });
      
      // Certificates collection
      await this.db.collection('certificates').createIndex({ certificateId: 1 }, { unique: true });
      await this.db.collection('certificates').createIndex({ batchId: 1 });
      await this.db.collection('certificates').createIndex({ issuer: 1 });
      
      console.log('✅ Database collections and indexes created');
    } catch (error) {
      console.error('Error creating collections:', error);
    }
  }

  // User operations
  async createUser(userData) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const user = {
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true
    };
    
    const result = await this.db.collection('users').insertOne(user);
    return { success: true, data: { ...user, _id: result.insertedId } };
  }

  async getUserByEmail(email) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const user = await this.db.collection('users').findOne({ email });
    return { success: true, data: user };
  }

  async getUserByWallet(walletAddress) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const user = await this.db.collection('users').findOne({ walletAddress });
    return { success: true, data: user };
  }

  // Batch operations
  async createBatch(batchData) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const batch = {
      ...batchData,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true
    };
    
    const result = await this.db.collection('batches').insertOne(batch);
    return { success: true, data: { ...batch, _id: result.insertedId } };
  }

  async getBatch(batchId) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const batch = await this.db.collection('batches').findOne({ batchId });
    return { success: true, data: batch };
  }

  async getAllBatches(filters = {}) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const batches = await this.db.collection('batches')
      .find(filters)
      .sort({ createdAt: -1 })
      .toArray();
    
    return { success: true, data: batches };
  }

  async updateBatch(batchId, updateData) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const result = await this.db.collection('batches').updateOne(
      { batchId },
      { 
        $set: { 
          ...updateData, 
          updatedAt: new Date() 
        } 
      }
    );
    
    return { success: true, data: { modifiedCount: result.modifiedCount } };
  }

  // Event operations
  async createEvent(eventData) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const event = {
      ...eventData,
      createdAt: new Date()
    };
    
    const result = await this.db.collection('events').insertOne(event);
    return { success: true, data: { ...event, _id: result.insertedId } };
  }

  async getBatchEvents(batchId) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const events = await this.db.collection('events')
      .find({ batchId })
      .sort({ timestamp: -1 })
      .toArray();
    
    return { success: true, data: events };
  }

  // Certificate operations
  async createCertificate(certificateData) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const certificate = {
      ...certificateData,
      createdAt: new Date(),
      isActive: true
    };
    
    const result = await this.db.collection('certificates').insertOne(certificate);
    return { success: true, data: { ...certificate, _id: result.insertedId } };
  }

  async getCertificate(certificateId) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const certificate = await this.db.collection('certificates').findOne({ certificateId });
    return { success: true, data: certificate };
  }

  // Analytics operations
  async getBatchAnalytics(filters = {}) {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const pipeline = [
      { $match: filters },
      {
        $group: {
          _id: null,
          totalBatches: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          averageQuality: { $avg: { $toInt: '$qualityGrade' } },
          statusCounts: {
            $push: '$status'
          }
        }
      }
    ];
    
    const result = await this.db.collection('batches').aggregate(pipeline).toArray();
    return { success: true, data: result[0] || {} };
  }

  async getSupplyChainStats() {
    if (!this.isConnected) throw new Error('Database not connected');
    
    const stats = await this.db.collection('batches').aggregate([
      {
        $group: {
          _id: null,
          totalBatches: { $sum: 1 },
          totalEvents: { $sum: 1 },
          averageTransitTime: { $avg: '$transitTime' }
        }
      }
    ]).toArray();
    
    return { success: true, data: stats[0] || {} };
  }

  isDatabaseConnected() {
    return this.isConnected;
  }

  async close() {
    if (this.client) {
      await this.client.close();
      this.isConnected = false;
    }
  }
}

module.exports = DatabaseService;
