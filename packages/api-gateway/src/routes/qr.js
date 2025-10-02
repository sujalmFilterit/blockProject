const express = require('express');
const QRGenerator = require('../services/qrService');
const QRScanner = require('../services/qrService');
const router = express.Router();

const qrGenerator = new QRGenerator();
const qrScanner = new QRScanner();

/**
 * Generate QR code for a batch
 * POST /api/qr/generate
 */
router.post('/generate', async (req, res) => {
  try {
    const { batchData, options } = req.body;
    
    if (!batchData || !batchData.batchId) {
      return res.status(400).json({
        success: false,
        message: 'Batch data with batchId is required'
      });
    }

    const result = await qrGenerator.generateBatchQR(batchData, options);
    
    res.json({
      success: true,
      data: result.data,
      message: 'QR code generated successfully'
    });

  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate QR code',
      error: error.message
    });
  }
});

/**
 * Generate QR code for an event
 * POST /api/qr/generate-event
 */
router.post('/generate-event', async (req, res) => {
  try {
    const { eventData, options } = req.body;
    
    if (!eventData || !eventData.batchId || !eventData.eventType) {
      return res.status(400).json({
        success: false,
        message: 'Event data with batchId and eventType is required'
      });
    }

    const result = await qrGenerator.generateEventQR(eventData, options);
    
    res.json({
      success: true,
      data: result.data,
      message: 'Event QR code generated successfully'
    });

  } catch (error) {
    console.error('Event QR generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate event QR code',
      error: error.message
    });
  }
});

/**
 * Generate QR code for a certificate
 * POST /api/qr/generate-certificate
 */
router.post('/generate-certificate', async (req, res) => {
  try {
    const { certificateData, options } = req.body;
    
    if (!certificateData || !certificateData.certificateId) {
      return res.status(400).json({
        success: false,
        message: 'Certificate data with certificateId is required'
      });
    }

    const result = await qrGenerator.generateCertificateQR(certificateData, options);
    
    res.json({
      success: true,
      data: result.data,
      message: 'Certificate QR code generated successfully'
    });

  } catch (error) {
    console.error('Certificate QR generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate certificate QR code',
      error: error.message
    });
  }
});

/**
 * Scan QR code
 * POST /api/qr/scan
 */
router.post('/scan', async (req, res) => {
  try {
    const { qrData } = req.body;
    
    if (!qrData) {
      return res.status(400).json({
        success: false,
        message: 'QR code data is required'
      });
    }

    const result = await qrScanner.scanQRCode(qrData);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error,
        type: result.type
      });
    }

    res.json({
      success: true,
      data: result.data,
      message: 'QR code scanned successfully'
    });

  } catch (error) {
    console.error('QR scan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to scan QR code',
      error: error.message
    });
  }
});

/**
 * Generate test QR code
 * GET /api/qr/test
 */
router.get('/test', async (req, res) => {
  try {
    const testData = {
      batchId: 'TEST001',
      produceType: 'Test Produce',
      farmer: 'Test Farmer',
      harvestDate: new Date().toISOString(),
      qualityGrade: 'A'
    };

    const result = await qrGenerator.generateBatchQR(testData);
    
    res.json({
      success: true,
      data: result.data,
      message: 'Test QR code generated successfully'
    });

  } catch (error) {
    console.error('Test QR generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate test QR code',
      error: error.message
    });
  }
});

/**
 * Verify QR code signature
 * POST /api/qr/verify
 */
router.post('/verify', async (req, res) => {
  try {
    const { qrData } = req.body;
    
    if (!qrData) {
      return res.status(400).json({
        success: false,
        message: 'QR code data is required'
      });
    }

    const parseResult = qrGenerator.parseQRPayload(qrData);
    
    res.json({
      success: parseResult.success,
      data: parseResult.success ? parseResult.data : null,
      message: parseResult.success ? 'QR code signature is valid' : 'Invalid QR code signature',
      error: parseResult.error
    });

  } catch (error) {
    console.error('QR verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify QR code',
      error: error.message
    });
  }
});

module.exports = router;
