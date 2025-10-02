import React, { useState, useEffect } from 'react';
import { QrCode, MapPin, Calendar, DollarSign, TrendingUp, Package, Star } from 'lucide-react';

const ConsumerDashboard = () => {
  const [scannedProducts, setScannedProducts] = useState([]);
  const [productJourney, setProductJourney] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleQRScan = async (qrData) => {
    try {
      setIsScanning(true);
      
      // Parse QR code data
      const productData = JSON.parse(qrData);
      
      // Fetch complete product journey from blockchain
      const response = await fetch(`/api/batches/${productData.data.batchId}/journey`);
      const journeyData = await response.json();
      
      if (journeyData.success) {
        setProductJourney(journeyData.data);
        
        // Add to scanned products history
        setScannedProducts(prev => [journeyData.data, ...prev]);
      }
    } catch (error) {
      console.error('Error scanning QR code:', error);
    } finally {
      setIsScanning(false);
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      'REGISTERED': <Package className="w-5 h-5 text-blue-600" />,
      'IN_TRANSIT': <TrendingUp className="w-5 h-5 text-yellow-600" />,
      'AT_WHOLESALER': <DollarSign className="w-5 h-5 text-purple-600" />,
      'AT_RETAILER': <Package className="w-5 h-5 text-green-600" />,
      'SOLD_TO_CONSUMER': <Star className="w-5 h-5 text-gray-600" />
    };
    return icons[status] || <Package className="w-5 h-5 text-gray-600" />;
  };

  const getStatusColor = (status) => {
    const colors = {
      'REGISTERED': 'bg-blue-100 text-blue-800',
      'IN_TRANSIT': 'bg-yellow-100 text-yellow-800',
      'AT_WHOLESALER': 'bg-purple-100 text-purple-800',
      'AT_RETAILER': 'bg-green-100 text-green-800',
      'SOLD_TO_CONSUMER': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Consumer Dashboard</h1>
          <p className="text-gray-600">Scan QR codes to trace your food's journey</p>
        </div>
        <button 
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
          onClick={() => setIsScanning(true)}
        >
          <QrCode className="w-5 h-5" />
          Scan QR Code
        </button>
      </div>

      {/* QR Scanner Modal */}
      {isScanning && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Scan QR Code</h3>
            <div className="text-center">
              <QrCode className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">Point your camera at the QR code</p>
              <input 
                type="text" 
                placeholder="Or paste QR code data here"
                className="w-full p-2 border border-gray-300 rounded-lg mb-4"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleQRScan(e.target.value);
                  }
                }}
              />
              <div className="flex gap-2">
                <button 
                  className="flex-1 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                  onClick={() => setIsScanning(false)}
                >
                  Cancel
                </button>
                <button 
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  onClick={() => handleQRScan('{"type":"batch_tracking","data":{"batchId":"1","produceType":"Tomatoes","farmer":"0x123","harvestDate":"2024-01-15","qualityGrade":"A"}}')}
                >
                  Test Scan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Journey Display */}
      {productJourney && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Product Journey</h2>
          
          {/* Product Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900">Product Details</h3>
              <p className="text-blue-700">Type: {productJourney.batchInfo.produceType}</p>
              <p className="text-blue-700">Quantity: {productJourney.batchInfo.quantity} kg</p>
              <p className="text-blue-700">Quality: {productJourney.batchInfo.qualityGrade}</p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-900">Farmer Info</h3>
              <p className="text-green-700">Farmer: {productJourney.batchInfo.farmer}</p>
              <p className="text-green-700">Location: {productJourney.batchInfo.location}</p>
              <p className="text-green-700">Harvest: {new Date(productJourney.batchInfo.harvestDate * 1000).toLocaleDateString()}</p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-900">Pricing</h3>
              <p className="text-purple-700">Farm Gate: ${productJourney.currentPrice}</p>
              <p className="text-purple-700">Current Status: {productJourney.batchInfo.status}</p>
            </div>
          </div>

          {/* Journey Timeline */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Supply Chain Journey</h3>
            <div className="space-y-3">
              {productJourney.events.map((event, index) => (
                <div key={event.eventId} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    {getStatusIcon(event.eventType)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-gray-900">{event.eventType.replace('_', ' ')}</h4>
                      <span className="text-sm text-gray-500">
                        {new Date(event.timestamp * 1000).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-600">{event.description}</p>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <MapPin className="w-4 h-4 mr-1" />
                      {event.location}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Scanned Products History */}
      {scannedProducts.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recently Scanned Products</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {scannedProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Package className="w-8 h-8 text-blue-600" />
                    <div>
                      <h3 className="font-medium text-gray-900">{product.batchInfo.produceType}</h3>
                      <p className="text-sm text-gray-600">Batch #{product.batchInfo.batchId}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(product.batchInfo.status)}`}>
                      {product.batchInfo.status.replace('_', ' ')}
                    </span>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(product.batchInfo.harvestDate * 1000).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {scannedProducts.length === 0 && !productJourney && (
        <div className="text-center py-12">
          <QrCode className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products scanned yet</h3>
          <p className="text-gray-600 mb-4">Scan a QR code to see the complete journey of your food</p>
          <button 
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            onClick={() => setIsScanning(true)}
          >
            Scan Your First Product
          </button>
        </div>
      )}
    </div>
  );
};

export default ConsumerDashboard;
