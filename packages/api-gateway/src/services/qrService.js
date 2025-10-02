const QRCode = require('qrcode');
const crypto = require('crypto');
const sharp = require('sharp');

class QRService {
  constructor() {
    this.signatureSecret = process.env.QR_SIGNATURE_SECRET || 'your-qr-signature-secret';
    this.appBaseUrl = process.env.APP_BASE_URL || 'http://localhost:3001';
    this.apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000';
  }

  // Generate QR code for batch tracking
  async generateBatchQR(batchData, options = {}) {
    try {
      const payload = this.createBatchPayload(batchData);
      const qrCodeDataURL = await this.generateQRCodeDataURL(payload, options);
      
      return {
        success: true,
        data: {
          batchId: batchData.batchId,
          qrCodeDataURL,
          payload,
          urls: {
            scan: `${this.appBaseUrl}/scan/${batchData.batchId}`,
            api: `${this.apiBaseUrl}/api/batches/${batchData.batchId}`,
            web: `${this.appBaseUrl}/batch/${batchData.batchId}`
          },
          signature: this.generateSignature(payload)
        }
      };
    } catch (error) {
      throw new Error(`QR generation failed: ${error.message}`);
    }
  }

  // Generate QR code for supply chain events
  async generateEventQR(eventData, options = {}) {
    try {
      const payload = this.createEventPayload(eventData);
      const qrCodeDataURL = await this.generateQRCodeDataURL(payload, options);
      
      return {
        success: true,
        data: {
          eventId: eventData.eventId,
          qrCodeDataURL,
          payload,
          urls: {
            scan: `${this.appBaseUrl}/scan/event/${eventData.eventId}`,
            api: `${this.apiBaseUrl}/api/events/${eventData.eventId}`,
            web: `${this.appBaseUrl}/event/${eventData.eventId}`
          },
          signature: this.generateSignature(payload)
        }
      };
    } catch (error) {
      throw new Error(`Event QR generation failed: ${error.message}`);
    }
  }

  // Generate QR code for certificates
  async generateCertificateQR(certificateData, options = {}) {
    try {
      const payload = this.createCertificatePayload(certificateData);
      const qrCodeDataURL = await this.generateQRCodeDataURL(payload, options);
      
      return {
        success: true,
        data: {
          certificateId: certificateData.certificateId,
          qrCodeDataURL,
          payload,
          urls: {
            scan: `${this.appBaseUrl}/scan/certificate/${certificateData.certificateId}`,
            api: `${this.apiBaseUrl}/api/certificates/${certificateData.certificateId}`,
            web: `${this.appBaseUrl}/certificate/${certificateData.certificateId}`
          },
          signature: this.generateSignature(payload)
        }
      };
    } catch (error) {
      throw new Error(`Certificate QR generation failed: ${error.message}`);
    }
  }

  // Scan and parse QR code data
  async scanQRCode(qrData) {
    try {
      let payload;
      
      // Try to parse as JSON first
      try {
        payload = JSON.parse(qrData);
      } catch (parseError) {
        // If not JSON, treat as URL and extract data
        payload = this.parseURLData(qrData);
      }

      // Validate payload structure
      if (!payload.type) {
        throw new Error('Invalid QR code: missing type field');
      }

      // Verify signature if present
      if (payload.signature && !this.verifySignature(payload, payload.signature)) {
        throw new Error('Invalid QR code: signature verification failed');
      }

      return {
        success: true,
        data: {
          type: payload.type,
          batch: payload.type === 'batch_tracking' ? payload : null,
          event: payload.type === 'event_tracking' ? payload : null,
          certificate: payload.type === 'certificate' ? payload : null,
          raw: payload
        }
      };
    } catch (error) {
      return {
        success: false,
        message: `QR scan failed: ${error.message}`
      };
    }
  }

  // Generate QR code data URL
  async generateQRCodeDataURL(data, options = {}) {
    const qrOptions = {
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: options.darkColor || '#000000',
        light: options.lightColor || '#FFFFFF'
      },
      width: options.width || 256,
      ...options
    };

    try {
      const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(data), qrOptions);
      return qrCodeDataURL;
    } catch (error) {
      throw new Error(`QR code generation failed: ${error.message}`);
    }
  }

  // Generate QR code as buffer
  async generateQRCodeBuffer(data, options = {}) {
    const qrOptions = {
      type: 'png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: options.darkColor || '#000000',
        light: options.lightColor || '#FFFFFF'
      },
      width: options.width || 256,
      ...options
    };

    try {
      const buffer = await QRCode.toBuffer(JSON.stringify(data), qrOptions);
      return buffer;
    } catch (error) {
      throw new Error(`QR code buffer generation failed: ${error.message}`);
    }
  }

  // Create batch payload
  createBatchPayload(batchData) {
    return {
      type: 'batch_tracking',
      version: '1.0',
      data: {
        batchId: batchData.batchId,
        produceType: batchData.produceType,
        farmer: batchData.farmer,
        harvestDate: batchData.harvestDate,
        qualityGrade: batchData.qualityGrade,
        ipfsHash: batchData.ipfsHash,
        timestamp: new Date().toISOString()
      },
      urls: {
        scan: `${this.appBaseUrl}/scan/${batchData.batchId}`,
        api: `${this.apiBaseUrl}/api/batches/${batchData.batchId}`,
        web: `${this.appBaseUrl}/batch/${batchData.batchId}`
      },
      signature: this.generateSignature(batchData)
    };
  }

  // Create event payload
  createEventPayload(eventData) {
    return {
      type: 'event_tracking',
      version: '1.0',
      data: {
        eventId: eventData.eventId,
        batchId: eventData.batchId,
        eventType: eventData.eventType,
        actor: eventData.actor,
        description: eventData.description,
        location: eventData.location,
        timestamp: eventData.timestamp || new Date().toISOString()
      },
      urls: {
        scan: `${this.appBaseUrl}/scan/event/${eventData.eventId}`,
        api: `${this.apiBaseUrl}/api/events/${eventData.eventId}`,
        web: `${this.appBaseUrl}/event/${eventData.eventId}`
      },
      signature: this.generateSignature(eventData)
    };
  }

  // Create certificate payload
  createCertificatePayload(certificateData) {
    return {
      type: 'certificate',
      version: '1.0',
      data: {
        certificateId: certificateData.certificateId,
        batchId: certificateData.batchId,
        certificateType: certificateData.certificateType,
        issuer: certificateData.issuer,
        issueDate: certificateData.issueDate,
        expiryDate: certificateData.expiryDate,
        ipfsHash: certificateData.ipfsHash
      },
      urls: {
        scan: `${this.appBaseUrl}/scan/certificate/${certificateData.certificateId}`,
        api: `${this.apiBaseUrl}/api/certificates/${certificateData.certificateId}`,
        web: `${this.appBaseUrl}/certificate/${certificateData.certificateId}`
      },
      signature: this.generateSignature(certificateData)
    };
  }

  // Generate cryptographic signature
  generateSignature(data) {
    const dataString = JSON.stringify(data);
    const signature = crypto
      .createHmac('sha256', this.signatureSecret)
      .update(dataString)
      .digest('hex');
    return signature;
  }

  // Verify signature
  verifySignature(data, signature) {
    const expectedSignature = this.generateSignature(data);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }

  // Parse URL data
  parseURLData(url) {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      
      if (pathParts.includes('batch')) {
        const batchId = pathParts[pathParts.indexOf('batch') + 1];
        return {
          type: 'batch_tracking',
          batchId,
          url: url
        };
      } else if (pathParts.includes('event')) {
        const eventId = pathParts[pathParts.indexOf('event') + 1];
        return {
          type: 'event_tracking',
          eventId,
          url: url
        };
      } else if (pathParts.includes('certificate')) {
        const certificateId = pathParts[pathParts.indexOf('certificate') + 1];
        return {
          type: 'certificate',
          certificateId,
          url: url
        };
      }
      
      throw new Error('Unrecognized URL format');
    } catch (error) {
      throw new Error(`URL parsing failed: ${error.message}`);
    }
  }

  // Generate QR code with logo
  async generateQRCodeWithLogo(data, logoPath, options = {}) {
    try {
      const qrBuffer = await this.generateQRCodeBuffer(data, options);
      const logoBuffer = await sharp(logoPath).resize(50, 50).png().toBuffer();
      
      const qrImage = sharp(qrBuffer);
      const { width, height } = await qrImage.metadata();
      
      const logoSize = Math.min(width, height) * 0.2;
      const logoX = (width - logoSize) / 2;
      const logoY = (height - logoSize) / 2;
      
      const finalImage = await qrImage
        .composite([{
          input: logoBuffer,
          top: Math.round(logoY),
          left: Math.round(logoX)
        }])
        .png()
        .toBuffer();
      
      return `data:image/png;base64,${finalImage.toString('base64')}`;
    } catch (error) {
      throw new Error(`QR code with logo generation failed: ${error.message}`);
    }
  }

  // Generate multiple QR codes for batch
  async generateBatchQRSet(batchData, options = {}) {
    try {
      const qrCodes = [];
      
      // Main batch QR
      const batchQR = await this.generateBatchQR(batchData, options);
      qrCodes.push({
        type: 'batch',
        ...batchQR.data
      });
      
      // Generate QR for each event
      if (batchData.events && batchData.events.length > 0) {
        for (const event of batchData.events) {
          const eventQR = await this.generateEventQR(event, options);
          qrCodes.push({
            type: 'event',
            ...eventQR.data
          });
        }
      }
      
      return {
        success: true,
        data: {
          batchId: batchData.batchId,
          qrCodes,
          totalCodes: qrCodes.length
        }
      };
    } catch (error) {
      throw new Error(`Batch QR set generation failed: ${error.message}`);
    }
  }
}

module.exports = QRService;
