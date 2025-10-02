import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

// Pricing Trends Chart
export const PricingTrendsChart = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Pricing Trends</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="farmGate" stroke="#8884d8" name="Farm Gate Price" />
          <Line type="monotone" dataKey="wholesale" stroke="#82ca9d" name="Wholesale Price" />
          <Line type="monotone" dataKey="retail" stroke="#ffc658" name="Retail Price" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Supply Chain Status Chart
export const SupplyChainStatusChart = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Supply Chain Status</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="status" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Quality Distribution Chart
export const QualityDistributionChart = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Quality Grade Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// Volume Trends Chart
export const VolumeTrendsChart = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Volume Trends</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="volume" stroke="#8884d8" fill="#8884d8" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// Margin Analysis Chart
export const MarginAnalysisChart = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Margin Analysis</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="produceType" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="farmGate" stackId="a" fill="#8884d8" name="Farm Gate" />
          <Bar dataKey="margin" stackId="a" fill="#82ca9d" name="Margin" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Fair Pricing Compliance Chart
export const FairPricingComplianceChart = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Fair Pricing Compliance</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="produceType" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="fairPrice" fill="#00C49F" name="Fair Price Range" />
          <Bar dataKey="actualPrice" fill="#FF8042" name="Actual Price" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Analytics Dashboard Component
export const AnalyticsDashboard = ({ userRole, data }) => {
  const getChartsForRole = (role) => {
    switch (role) {
      case 'FARMER':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <QualityDistributionChart data={data.qualityDistribution} />
            <VolumeTrendsChart data={data.volumeTrends} />
          </div>
        );
      case 'WHOLESALER':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PricingTrendsChart data={data.pricingTrends} />
            <MarginAnalysisChart data={data.marginAnalysis} />
            <FairPricingComplianceChart data={data.fairPricing} />
          </div>
        );
      case 'RETAILER':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SupplyChainStatusChart data={data.supplyChainStatus} />
            <PricingTrendsChart data={data.pricingTrends} />
          </div>
        );
      case 'CONSUMER':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <QualityDistributionChart data={data.qualityDistribution} />
            <SupplyChainStatusChart data={data.supplyChainStatus} />
          </div>
        );
      default:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PricingTrendsChart data={data.pricingTrends} />
            <SupplyChainStatusChart data={data.supplyChainStatus} />
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
        <div className="text-sm text-gray-600">
          Role: <span className="font-semibold">{userRole}</span>
        </div>
      </div>
      {getChartsForRole(userRole)}
    </div>
  );
};

export default AnalyticsDashboard;
