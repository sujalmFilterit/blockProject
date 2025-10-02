const express = require('express');
const router = express.Router();

// Simple QR service for testing
class SimpleQRGenerator {
  async generateBatchQR(batchData, options = {}) {
    return {
      success: true,
      data: {
        batchId: batchData.batchId,
        qrCodeDataURL: `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==`,
        payload: JSON.stringify({
          type: 'batch_tracking',
          batchId: batchData.batchId,
          produceType: batchData.produceType,
          farmer: batchData.farmer,
          harvestDate: batchData.harvestDate,
          qualityGrade: batchData.qualityGrade
        }),
        urls: {
          scan: `http://localhost:3001/scan/${batchData.batchId}`,
          api: `http://localhost:3000/api/batches/${batchData.batchId}`,
          web: `http://localhost:3001/batch/${batchData.batchId}`
        }
      }
    };
  }

  async generateEventQR(eventData, options = {}) {
    return {
      success: true,
      data: {
        eventId: eventData.eventId,
        qrCodeDataURL: `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==`,
        payload: JSON.stringify(eventData)
      }
    };
  }

  async generateCertificateQR(certificateData, options = {}) {
    return {
      success: true,
      data: {
        certificateId: certificateData.certificateId,
        qrCodeDataURL: `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==`,
        payload: JSON.stringify(certificateData)
      }
    };
  }

  verifySignature(payload, signature) {
    return true; // Mock verification
  }
}

class SimpleQRScanner {
  async scanQRCode(qrData) {
    try {
      const payload = JSON.parse(qrData);
      return {
        success: true,
        data: {
          type: payload.type,
          batch: payload.batchId ? payload : null,
          event: payload.eventId ? payload : null,
          certificate: payload.certificateId ? payload : null
        }
      };
    } catch (error) {
      return {
        success: false,
        message: 'Invalid QR code data'
      };
    }
  }
}

const qrGenerator = new SimpleQRGenerator();
const qrScanner = new SimpleQRScanner();

// Route to generate a QR code for a batch
router.post('/generate', async (req, res) => {
  try {
    const { batchData, options } = req.body;
    if (!batchData) {
      return res.status(400).json({ success: false, message: 'Batch data is required' });
    }
    const result = await qrGenerator.generateBatchQR(batchData, options);
    res.status(200).json(result);
  } catch (error) {
    console.error('API Error generating batch QR:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Route to generate a QR code for an event
router.post('/generate-event', async (req, res) => {
  try {
    const { eventData, options } = req.body;
    if (!eventData) {
      return res.status(400).json({ success: false, message: 'Event data is required' });
    }
    const result = await qrGenerator.generateEventQR(eventData, options);
    res.status(200).json(result);
  } catch (error) {
    console.error('API Error generating event QR:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Route to generate a QR code for a certificate
router.post('/generate-certificate', async (req, res) => {
  try {
    const { certificateData, options } = req.body;
    if (!certificateData) {
      return res.status(400).json({ success: false, message: 'Certificate data is required' });
    }
    const result = await qrGenerator.generateCertificateQR(certificateData, options);
    res.status(200).json(result);
  } catch (error) {
    console.error('API Error generating certificate QR:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Route to scan and parse QR code data
router.post('/scan', async (req, res) => {
  try {
    const { qrData } = req.body;
    if (!qrData) {
      return res.status(400).json({ success: false, message: 'QR data is required' });
    }
    const result = await qrScanner.scanQRCode(qrData);
    res.status(200).json(result);
  } catch (error) {
    console.error('API Error scanning QR:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Route to generate a test QR code (for quick testing)
router.get('/test', async (req, res) => {
  try {
    const testData = {
      batchId: 'TEST001',
      produceType: 'Test Produce',
      farmer: 'Test Farmer',
      harvestDate: new Date().toISOString(),
      qualityGrade: 'A',
      ipfsHash: 'QmTestHash'
    };
    const result = await qrGenerator.generateBatchQR(testData);
    res.status(200).json(result);
  } catch (error) {
    console.error('API Error generating test QR:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Route to verify QR code signature
router.post('/verify', async (req, res) => {
  try {
    const { payload, signature } = req.body;
    if (!payload || !signature) {
      return res.status(400).json({ success: false, message: 'Payload and signature are required' });
    }
    const isValid = qrGenerator.verifySignature(payload, signature);
    res.status(200).json({ success: true, isValid });
  } catch (error) {
    console.error('API Error verifying QR signature:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
