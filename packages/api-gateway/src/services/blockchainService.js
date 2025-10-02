const { ethers } = require('ethers');

class BlockchainService {
  constructor() {
    this.provider = null;
    this.wallet = null;
    this.supplyChainContract = null;
    this.pricingContract = null;
    this.isConnected = false;
  }

  async initialize() {
    try {
      console.log('🔗 Initializing blockchain connection...');
      
      // Initialize provider
      this.provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:8545');
      
      // Initialize wallet
      this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
      
      // Contract ABIs (simplified for now)
      const supplyChainABI = [
        "function registerBatch(string memory _produceType, uint256 _quantity, uint256 _harvestDate, string memory _location, string memory _qualityGrade, string memory _ipfsHash) external returns (uint256)",
        "function getBatch(uint256 _batchId) external view returns (tuple(uint256 batchId, address farmer, string produceType, uint256 quantity, uint256 harvestDate, string location, string qualityGrade, uint8 status, uint256 createdAt, uint256 updatedAt, string ipfsHash, bool isActive))",
        "function getTotalBatches() external view returns (uint256)",
        "function updateBatchStatus(uint256 _batchId, uint8 _newStatus, string memory _description, string memory _location, string memory _ipfsHash) external",
        "function getBatchEvents(uint256 _batchId) external view returns (tuple(uint256 eventId, uint256 batchId, address actor, string eventType, string description, uint256 timestamp, string location, string ipfsHash)[] memory)",
        "event BatchCreated(uint256 indexed batchId, address indexed farmer, string produceType, uint256 quantity, string ipfsHash)",
        "event BatchStatusUpdated(uint256 indexed batchId, uint8 oldStatus, uint8 newStatus, address indexed actor)"
      ];

      const pricingABI = [
        "function setBatchPricing(uint256 _batchId, uint256 _farmGatePrice, uint256 _wholesalePrice, uint256 _retailPrice, uint256 _transportCost) external",
        "function getBatchPricing(uint256 _batchId) external view returns (tuple(uint256 farmGatePrice, uint256 wholesalePrice, uint256 retailPrice, uint256 transportCost, uint256 margin, uint256 timestamp, address setter))",
        "function setFairPriceRange(string memory _produceType, uint256 _minPrice, uint256 _maxPrice) external",
        "function checkFairPricing(uint256 _batchId, string memory _produceType) external view returns (bool isFair, string memory violationType)"
      ];

      // Initialize contracts
      this.supplyChainContract = new ethers.Contract(
        process.env.SUPPLY_CHAIN_CONTRACT_ADDRESS,
        supplyChainABI,
        this.wallet
      );

      this.pricingContract = new ethers.Contract(
        process.env.PRICING_CONTRACT_ADDRESS,
        pricingABI,
        this.wallet
      );

      // Test connection
      const network = await this.provider.getNetwork();
      const balance = await this.provider.getBalance(this.wallet.address);
      
      console.log(`✅ Connected to ${network.name} (Chain ID: ${network.chainId})`);
      console.log(`💰 Wallet balance: ${ethers.formatEther(balance)} ETH`);
      console.log(`📝 SupplyChain: ${process.env.SUPPLY_CHAIN_CONTRACT_ADDRESS}`);
      console.log(`💰 Pricing: ${process.env.PRICING_CONTRACT_ADDRESS}`);
      
      this.isConnected = true;
      return true;
    } catch (error) {
      console.error('❌ Blockchain initialization failed:', error.message);
      this.isConnected = false;
      return false;
    }
  }

  async registerBatch(batchData) {
    if (!this.isConnected) {
      throw new Error('Blockchain not connected');
    }

    try {
      const tx = await this.supplyChainContract.registerBatch(
        batchData.produceType,
        batchData.quantity,
        batchData.harvestDate,
        batchData.location,
        batchData.qualityGrade,
        batchData.ipfsHash
      );

      const receipt = await tx.wait();
      
      return {
        success: true,
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        batchId: receipt.logs[0]?.args?.batchId?.toString() || 'unknown'
      };
    } catch (error) {
      console.error('Error registering batch on blockchain:', error);
      throw new Error(`Blockchain registration failed: ${error.message}`);
    }
  }

  async getBatch(batchId) {
    if (!this.isConnected) {
      throw new Error('Blockchain not connected');
    }

    try {
      const batch = await this.supplyChainContract.getBatch(batchId);
      
      return {
        success: true,
        data: {
          batchId: batch.batchId.toString(),
          farmer: batch.farmer,
          produceType: batch.produceType,
          quantity: batch.quantity.toString(),
          harvestDate: batch.harvestDate.toString(),
          location: batch.location,
          qualityGrade: batch.qualityGrade,
          status: batch.status,
          createdAt: batch.createdAt.toString(),
          updatedAt: batch.updatedAt.toString(),
          ipfsHash: batch.ipfsHash,
          isActive: batch.isActive
        }
      };
    } catch (error) {
      console.error('Error fetching batch from blockchain:', error);
      throw new Error(`Blockchain batch fetch failed: ${error.message}`);
    }
  }

  async getTotalBatches() {
    if (!this.isConnected) {
      throw new Error('Blockchain not connected');
    }

    try {
      const totalBatches = await this.supplyChainContract.getTotalBatches();
      return {
        success: true,
        data: {
          totalBatches: totalBatches.toString()
        }
      };
    } catch (error) {
      console.error('Error fetching total batches from blockchain:', error);
      throw new Error(`Blockchain total batches fetch failed: ${error.message}`);
    }
  }

  async updateBatchStatus(batchId, status, description, location, ipfsHash) {
    if (!this.isConnected) {
      throw new Error('Blockchain not connected');
    }

    try {
      const statusMap = {
        'IN_TRANSIT': 1,
        'AT_WHOLESALER': 2,
        'AT_RETAILER': 3,
        'SOLD_TO_CONSUMER': 4
      };

      const statusValue = statusMap[status];
      if (statusValue === undefined) {
        throw new Error(`Invalid status: ${status}`);
      }

      const tx = await this.supplyChainContract.updateBatchStatus(
        batchId,
        statusValue,
        description,
        location,
        ipfsHash
      );

      const receipt = await tx.wait();
      
      return {
        success: true,
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      console.error('Error updating batch status on blockchain:', error);
      throw new Error(`Blockchain status update failed: ${error.message}`);
    }
  }

  async getBatchEvents(batchId) {
    if (!this.isConnected) {
      throw new Error('Blockchain not connected');
    }

    try {
      const events = await this.supplyChainContract.getBatchEvents(batchId);
      
      return {
        success: true,
        data: events.map(event => ({
          eventId: event.eventId.toString(),
          batchId: event.batchId.toString(),
          actor: event.actor,
          eventType: event.eventType,
          description: event.description,
          timestamp: event.timestamp.toString(),
          location: event.location,
          ipfsHash: event.ipfsHash
        }))
      };
    } catch (error) {
      console.error('Error fetching batch events from blockchain:', error);
      throw new Error(`Blockchain events fetch failed: ${error.message}`);
    }
  }

  async setBatchPricing(batchId, pricing) {
    if (!this.isConnected) {
      throw new Error('Blockchain not connected');
    }

    try {
      const tx = await this.pricingContract.setBatchPricing(
        batchId,
        pricing.farmGatePrice,
        pricing.wholesalePrice,
        pricing.retailPrice,
        pricing.transportCost
      );

      const receipt = await tx.wait();
      
      return {
        success: true,
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      console.error('Error setting batch pricing on blockchain:', error);
      throw new Error(`Blockchain pricing update failed: ${error.message}`);
    }
  }

  async getBatchPricing(batchId) {
    if (!this.isConnected) {
      throw new Error('Blockchain not connected');
    }

    try {
      const pricing = await this.pricingContract.getBatchPricing(batchId);
      
      return {
        success: true,
        data: {
          farmGatePrice: pricing.farmGatePrice.toString(),
          wholesalePrice: pricing.wholesalePrice.toString(),
          retailPrice: pricing.retailPrice.toString(),
          transportCost: pricing.transportCost.toString(),
          margin: pricing.margin.toString(),
          timestamp: pricing.timestamp.toString(),
          setter: pricing.setter
        }
      };
    } catch (error) {
      console.error('Error fetching batch pricing from blockchain:', error);
      throw new Error(`Blockchain pricing fetch failed: ${error.message}`);
    }
  }

  isBlockchainConnected() {
    return this.isConnected;
  }
}

module.exports = BlockchainService;
