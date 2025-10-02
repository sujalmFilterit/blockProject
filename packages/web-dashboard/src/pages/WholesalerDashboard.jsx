import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Package, AlertCircle, CheckCircle } from 'lucide-react';

const WholesalerDashboard = () => {
  const [batches, setBatches] = useState([]);
  const [pricingData, setPricingData] = useState({});
  const [stats, setStats] = useState({
    totalBatches: 0,
    pendingPricing: 0,
    totalValue: 0,
    averageMargin: 0
  });

  useEffect(() => {
    fetchBatches();
    fetchPricingData();
  }, []);

  const fetchBatches = async () => {
    try {
      const response = await fetch('/api/batches');
      const data = await response.json();
      if (data.success) {
        setBatches(data.data);
        calculateStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching batches:', error);
    }
  };

  const fetchPricingData = async () => {
    // Fetch pricing information for batches
    const pricingPromises = batches.map(async (batch) => {
      try {
        const response = await fetch(`/api/batches/${batch.batchId}/pricing`);
        const data = await response.json();
        return { batchId: batch.batchId, pricing: data.data };
      } catch (error) {
        return { batchId: batch.batchId, pricing: null };
      }
    });
    
    const pricingResults = await Promise.all(pricingPromises);
    const pricingMap = {};
    pricingResults.forEach(result => {
      pricingMap[result.batchId] = result.pricing;
    });
    setPricingData(pricingMap);
  };

  const calculateStats = (batchData) => {
    const totalBatches = batchData.length;
    const pendingPricing = batchData.filter(batch => !pricingData[batch.batchId]).length;
    const totalValue = batchData.reduce((sum, batch) => {
      const pricing = pricingData[batch.batchId];
      return sum + (pricing ? pricing.retailPrice : 0);
    }, 0);
    const averageMargin = 15; // Calculate based on pricing data

    setStats({
      totalBatches,
      pendingPricing,
      totalValue,
      averageMargin
    });
  };

  const setBatchPricing = async (batchId, pricing) => {
    try {
      const response = await fetch(`/api/batches/${batchId}/pricing`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pricing)
      });
      
      if (response.ok) {
        // Refresh pricing data
        fetchPricingData();
      }
    } catch (error) {
      console.error('Error setting pricing:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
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
          <h1 className="text-3xl font-bold text-gray-900">Wholesaler Dashboard</h1>
          <p className="text-gray-600">Set fair pricing and manage supply chain</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Package className="w-8 h-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Batches</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalBatches}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <AlertCircle className="w-8 h-8 text-yellow-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Pricing</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingPricing}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <DollarSign className="w-8 h-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">${stats.totalValue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Margin</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageMargin}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Management */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Batch Pricing Management</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Batch ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Produce
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Current Pricing
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {batches.map((batch) => {
                const pricing = pricingData[batch.batchId];
                return (
                  <tr key={batch.batchId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{batch.batchId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {batch.produceType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {batch.quantity} kg
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(batch.status)}`}>
                        {batch.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {pricing ? (
                        <div className="space-y-1">
                          <div>Farm: ${pricing.farmGatePrice}</div>
                          <div>Wholesale: ${pricing.wholesalePrice}</div>
                          <div>Retail: ${pricing.retailPrice}</div>
                        </div>
                      ) : (
                        <span className="text-yellow-600">Not Set</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button 
                        className="text-blue-600 hover:text-blue-900 mr-3"
                        onClick={() => setBatchPricing(batch.batchId, {
                          farmGatePrice: 100,
                          wholesalePrice: 150,
                          retailPrice: 200,
                          transportCost: 20
                        })}
                      >
                        Set Pricing
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default WholesalerDashboard;
