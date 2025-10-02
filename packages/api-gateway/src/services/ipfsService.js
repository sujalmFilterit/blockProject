const { create } = require('ipfs-http-client');
const fs = require('fs');
const path = require('path');

class IPFSService {
  constructor() {
    this.ipfsUrl = process.env.IPFS_URL || 'http://localhost:5001';
    this.gatewayUrl = process.env.IPFS_GATEWAY_URL || 'http://localhost:8080';
    this.client = null;
    this.isConnected = false;
  }

  async initialize() {
    try {
      console.log('🌐 Initializing IPFS connection...');
      
      this.client = create({
        url: this.ipfsUrl,
        timeout: 30000
      });
      
      // Test connection
      const version = await this.client.version();
      console.log(`✅ IPFS connected: ${version.version}`);
      
      this.isConnected = true;
      return true;
    } catch (error) {
      console.error('❌ IPFS connection failed:', error.message);
      this.isConnected = false;
      return false;
    }
  }

  // Upload file to IPFS
  async uploadFile(filePath, options = {}) {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      const fileBuffer = fs.readFileSync(filePath);
      const result = await this.client.add(fileBuffer, {
        pin: options.pin !== false,
        ...options
      });
      
      return {
        success: true,
        data: {
          hash: result.cid.toString(),
          size: result.size,
          path: result.path,
          url: `${this.gatewayUrl}/ipfs/${result.cid.toString()}`
        }
      };
    } catch (error) {
      throw new Error(`IPFS upload failed: ${error.message}`);
    }
  }

  // Upload buffer to IPFS
  async uploadBuffer(buffer, options = {}) {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      const result = await this.client.add(buffer, {
        pin: options.pin !== false,
        ...options
      });
      
      return {
        success: true,
        data: {
          hash: result.cid.toString(),
          size: result.size,
          path: result.path,
          url: `${this.gatewayUrl}/ipfs/${result.cid.toString()}`
        }
      };
    } catch (error) {
      throw new Error(`IPFS buffer upload failed: ${error.message}`);
    }
  }

  // Upload JSON data to IPFS
  async uploadJSON(data, options = {}) {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      const jsonString = JSON.stringify(data, null, 2);
      const result = await this.client.add(jsonString, {
        pin: options.pin !== false,
        ...options
      });
      
      return {
        success: true,
        data: {
          hash: result.cid.toString(),
          size: result.size,
          path: result.path,
          url: `${this.gatewayUrl}/ipfs/${result.cid.toString()}`
        }
      };
    } catch (error) {
      throw new Error(`IPFS JSON upload failed: ${error.message}`);
    }
  }

  // Download file from IPFS
  async downloadFile(hash, outputPath = null) {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      const chunks = [];
      for await (const chunk of this.client.cat(hash)) {
        chunks.push(chunk);
      }
      
      const fileBuffer = Buffer.concat(chunks);
      
      if (outputPath) {
        fs.writeFileSync(outputPath, fileBuffer);
        return {
          success: true,
          data: {
            path: outputPath,
            size: fileBuffer.length
          }
        };
      }
      
      return {
        success: true,
        data: {
          buffer: fileBuffer,
          size: fileBuffer.length
        }
      };
    } catch (error) {
      throw new Error(`IPFS download failed: ${error.message}`);
    }
  }

  // Get file info from IPFS
  async getFileInfo(hash) {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      const stats = await this.client.stat(hash);
      return {
        success: true,
        data: {
          hash,
          size: stats.size,
          cumulativeSize: stats.cumulativeSize,
          blocks: stats.blocks,
          type: stats.type,
          url: `${this.gatewayUrl}/ipfs/${hash}`
        }
      };
    } catch (error) {
      throw new Error(`IPFS file info failed: ${error.message}`);
    }
  }

  // Pin content to IPFS
  async pinContent(hash) {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      await this.client.pin.add(hash);
      return {
        success: true,
        data: {
          hash,
          pinned: true
        }
      };
    } catch (error) {
      throw new Error(`IPFS pin failed: ${error.message}`);
    }
  }

  // Unpin content from IPFS
  async unpinContent(hash) {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      await this.client.pin.rm(hash);
      return {
        success: true,
        data: {
          hash,
          pinned: false
        }
      };
    } catch (error) {
      throw new Error(`IPFS unpin failed: ${error.message}`);
    }
  }

  // Get pinned content
  async getPinnedContent() {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      const pins = [];
      for await (const pin of this.client.pin.ls()) {
        pins.push({
          hash: pin.cid.toString(),
          type: pin.type
        });
      }
      
      return {
        success: true,
        data: pins
      };
    } catch (error) {
      throw new Error(`IPFS pin list failed: ${error.message}`);
    }
  }

  // Upload batch documents
  async uploadBatchDocuments(batchId, documents) {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      const uploadResults = [];
      
      for (const doc of documents) {
        let result;
        
        if (doc.type === 'file') {
          result = await this.uploadFile(doc.path, { pin: true });
        } else if (doc.type === 'json') {
          result = await this.uploadJSON(doc.data, { pin: true });
        } else if (doc.type === 'buffer') {
          result = await this.uploadBuffer(doc.buffer, { pin: true });
        }
        
        uploadResults.push({
          name: doc.name,
          type: doc.type,
          hash: result.data.hash,
          url: result.data.url
        });
      }
      
      // Create batch manifest
      const manifest = {
        batchId,
        documents: uploadResults,
        uploadedAt: new Date().toISOString()
      };
      
      const manifestResult = await this.uploadJSON(manifest, { pin: true });
      
      return {
        success: true,
        data: {
          batchId,
          documents: uploadResults,
          manifestHash: manifestResult.data.hash,
          manifestUrl: manifestResult.data.url
        }
      };
    } catch (error) {
      throw new Error(`Batch documents upload failed: ${error.message}`);
    }
  }

  // Upload certificate documents
  async uploadCertificateDocuments(certificateId, documents) {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      const uploadResults = [];
      
      for (const doc of documents) {
        let result;
        
        if (doc.type === 'file') {
          result = await this.uploadFile(doc.path, { pin: true });
        } else if (doc.type === 'json') {
          result = await this.uploadJSON(doc.data, { pin: true });
        } else if (doc.type === 'buffer') {
          result = await this.uploadBuffer(doc.buffer, { pin: true });
        }
        
        uploadResults.push({
          name: doc.name,
          type: doc.type,
          hash: result.data.hash,
          url: result.data.url
        });
      }
      
      // Create certificate manifest
      const manifest = {
        certificateId,
        documents: uploadResults,
        uploadedAt: new Date().toISOString()
      };
      
      const manifestResult = await this.uploadJSON(manifest, { pin: true });
      
      return {
        success: true,
        data: {
          certificateId,
          documents: uploadResults,
          manifestHash: manifestResult.data.hash,
          manifestUrl: manifestResult.data.url
        }
      };
    } catch (error) {
      throw new Error(`Certificate documents upload failed: ${error.message}`);
    }
  }

  // Get content from IPFS URL
  async getContentFromURL(ipfsUrl) {
    try {
      const hash = ipfsUrl.replace(`${this.gatewayUrl}/ipfs/`, '');
      return await this.downloadFile(hash);
    } catch (error) {
      throw new Error(`IPFS URL content retrieval failed: ${error.message}`);
    }
  }

  // Verify content integrity
  async verifyContent(hash, expectedHash) {
    try {
      const content = await this.downloadFile(hash);
      const actualHash = content.data.buffer.toString('hex');
      return actualHash === expectedHash;
    } catch (error) {
      return false;
    }
  }

  // Get IPFS node info
  async getNodeInfo() {
    if (!this.isConnected) {
      throw new Error('IPFS not connected');
    }

    try {
      const id = await this.client.id();
      const version = await this.client.version();
      
      return {
        success: true,
        data: {
          id: id.id,
          addresses: id.addresses,
          version: version.version,
          protocolVersion: version.protocolVersion
        }
      };
    } catch (error) {
      throw new Error(`IPFS node info failed: ${error.message}`);
    }
  }

  isIPFSConnected() {
    return this.isConnected;
  }
}

module.exports = IPFSService;
