import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Plus, Package, TrendingUp, AlertCircle, CheckCircle, Clock, MapPin, 
  BarChart3, Activity, Users, DollarSign, Star, ArrowUpRight, ArrowDownRight,
  User, ShoppingCart, Truck, Building, Eye, QrCode, Settings, Bell,
  TrendingDown, Calendar, Zap, Shield, Globe, Target, Search, Filter,
  Download, Upload, RefreshCw, Thermometer, Droplets, Sun, Cloud,
  TrendingUp as TrendUp, TrendingDown as TrendDown, AlertTriangle,
  CheckCircle2, XCircle, Info, Download as DownloadIcon
} from 'lucide-react'
import SimpleChart from '../components/SimpleChart'

const Dashboard = () => {
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [weatherData, setWeatherData] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [showFilters, setShowFilters] = useState(false)
  const [analyticsData, setAnalyticsData] = useState({
    totalFarmers: 0,
    totalBatches: 0,
    averagePrice: 0,
    totalConsumers: 0
  })

  // Fetch real data from API
  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/batches')
        const data = await response.json()
        
        if (data.success) {
          setBatches(data.data)
        } else {
          console.error('Failed to fetch batches:', data.message)
          // Add sample data for demonstration if API fails
          setBatches([
            {
              _id: 'sample1',
              batchId: 'BATCH001',
              produceType: 'Organic Tomatoes',
              farmer: 'John Doe',
              harvestDate: new Date('2024-01-15T10:00:00Z'),
              qualityGrade: 'A',
              quantity: '100',
              location: 'Farm A, California',
              status: 'REGISTERED',
              createdAt: new Date('2024-01-15T10:00:00Z')
            },
            {
              _id: 'sample2',
              batchId: 'BATCH002',
              produceType: 'Organic Lettuce',
              farmer: 'Jane Smith',
              harvestDate: new Date('2024-01-16T08:00:00Z'),
              qualityGrade: 'B',
              quantity: '75',
              location: 'Farm B, Oregon',
              status: 'IN_TRANSIT',
              createdAt: new Date('2024-01-16T08:00:00Z')
            },
            {
              _id: 'sample3',
              batchId: 'BATCH003',
              produceType: 'Organic Carrots',
              farmer: 'Mike Johnson',
              harvestDate: new Date('2024-01-17T09:00:00Z'),
              qualityGrade: 'A',
              quantity: '150',
              location: 'Farm C, Washington',
              status: 'AT_WHOLESALER',
              createdAt: new Date('2024-01-17T09:00:00Z')
            }
          ])
        }
      } catch (error) {
        console.error('Error fetching batches:', error)
        // Add sample data for demonstration
        setBatches([
          {
            _id: 'sample1',
            batchId: 'BATCH001',
            produceType: 'Organic Tomatoes',
            farmer: 'John Doe',
            harvestDate: new Date('2024-01-15T10:00:00Z'),
            qualityGrade: 'A',
            quantity: '100',
            location: 'Farm A, California',
            status: 'REGISTERED',
            createdAt: new Date('2024-01-15T10:00:00Z')
          },
          {
            _id: 'sample2',
            batchId: 'BATCH002',
            produceType: 'Organic Lettuce',
            farmer: 'Jane Smith',
            harvestDate: new Date('2024-01-16T08:00:00Z'),
            qualityGrade: 'B',
            quantity: '75',
            location: 'Farm B, Oregon',
            status: 'IN_TRANSIT',
            createdAt: new Date('2024-01-16T08:00:00Z')
          },
          {
            _id: 'sample3',
            batchId: 'BATCH003',
            produceType: 'Organic Carrots',
            farmer: 'Mike Johnson',
            harvestDate: new Date('2024-01-17T09:00:00Z'),
            qualityGrade: 'A',
            quantity: '150',
            location: 'Farm C, Washington',
            status: 'AT_WHOLESALER',
            createdAt: new Date('2024-01-17T09:00:00Z')
          }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchBatches()
  }, [])

  // Fetch weather data
  useEffect(() => {
    const fetchWeatherData = async () => {
      try {
        // Mock weather data for demonstration
        setWeatherData({
          temperature: 24,
          humidity: 65,
          condition: 'sunny',
          forecast: [
            { day: 'Today', temp: 24, condition: 'sunny' },
            { day: 'Tomorrow', temp: 22, condition: 'cloudy' },
            { day: 'Day 3', temp: 26, condition: 'sunny' }
          ]
        })
      } catch (error) {
        console.error('Error fetching weather data:', error)
      }
    }

    fetchWeatherData()
  }, [])

  // Generate notifications
  useEffect(() => {
    const generateNotifications = () => {
      const newNotifications = [
        { id: 1, type: 'success', message: 'Batch BATCH001 quality check passed', time: '2 min ago', icon: CheckCircle2 },
        { id: 2, type: 'warning', message: 'Weather alert: High humidity expected', time: '15 min ago', icon: AlertTriangle },
        { id: 3, type: 'info', message: 'New pricing update available', time: '1 hour ago', icon: Info },
        { id: 4, type: 'success', message: 'BATCH002 successfully transferred', time: '2 hours ago', icon: CheckCircle2 }
      ]
      setNotifications(newNotifications)
    }

    generateNotifications()
  }, [])

  // Calculate analytics data
  useEffect(() => {
    const totalQuantity = batches.reduce((sum, batch) => sum + parseInt(batch.quantity || 0), 0)
    const avgQuality = batches.length > 0 ? 
      batches.reduce((sum, batch) => sum + (batch.qualityGrade === 'A' ? 95 : batch.qualityGrade === 'B' ? 85 : 75), 0) / batches.length : 0
    
    setAnalyticsData({
      totalFarmers: 12,
      totalBatches: batches.length,
      averagePrice: 3.25,
      totalConsumers: 156
    })
  }, [batches])

  // Filter batches based on search and filters
  const filteredBatches = batches.filter(batch => {
    const matchesSearch = batch.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         batch.produceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         batch.location.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || batch.status === statusFilter
    
    const matchesDate = dateFilter === 'all' || (() => {
      const batchDate = new Date(batch.createdAt)
      const now = new Date()
      const daysDiff = Math.floor((now - batchDate) / (1000 * 60 * 60 * 24))
      
      switch (dateFilter) {
        case 'today': return daysDiff === 0
        case 'week': return daysDiff <= 7
        case 'month': return daysDiff <= 30
        default: return true
      }
    })()
    
    return matchesSearch && matchesStatus && matchesDate
  })

  // Export data functionality
  const exportData = () => {
    const csvContent = [
      ['Batch ID', 'Produce Type', 'Quantity', 'Status', 'Location', 'Harvest Date', 'Quality Grade'],
      ...filteredBatches.map(batch => [
        batch.batchId,
        batch.produceType,
        batch.quantity,
        batch.status,
        batch.location,
        new Date(batch.harvestDate).toLocaleDateString(),
        batch.qualityGrade
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `batches-export-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  // Refresh data
  const refreshData = () => {
    setLoading(true)
    // Simulate refresh
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }

  const getStatusBadge = (status) => {
    const statusClasses = {
      'REGISTERED': 'status-badge status-registered',
      'IN_TRANSIT': 'status-badge status-in-transit',
      'AT_WHOLESALER': 'status-badge status-at-wholesaler',
      'AT_RETAILER': 'status-badge status-at-retailer',
      'SOLD_TO_CONSUMER': 'status-badge status-sold'
    }
    return statusClasses[status] || 'status-badge bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'REGISTERED':
        return <CheckCircle className="h-4 w-4" />
      case 'IN_TRANSIT':
        return <Clock className="h-4 w-4" />
      case 'AT_WHOLESALER':
        return <Package className="h-4 w-4" />
      case 'AT_RETAILER':
        return <Package className="h-4 w-4" />
      case 'SOLD_TO_CONSUMER':
        return <CheckCircle className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  // Mock data for charts
  const batchCreationData = [
    { month: 'Jan', batches: 12 },
    { month: 'Feb', batches: 18 },
    { month: 'Mar', batches: 25 },
    { month: 'Apr', batches: 22 },
    { month: 'May', batches: 30 },
    { month: 'Jun', batches: 28 }
  ]

  const pricingData = [
    { wholesaler: 'Green Valley Co.', price: 2.85 },
    { wholesaler: 'Fresh Foods Ltd.', price: 3.20 },
    { wholesaler: 'Organic Supply', price: 2.95 },
    { wholesaler: 'Farm Direct', price: 3.10 }
  ]

  const produceTypeData = [
    { type: 'Tomatoes', percentage: 35, color: 'bg-red-500' },
    { type: 'Lettuce', percentage: 25, color: 'bg-green-500' },
    { type: 'Carrots', percentage: 20, color: 'bg-orange-500' },
    { type: 'Other', percentage: 20, color: 'bg-blue-500' }
  ]

  const activityFeed = [
    { id: 1, action: 'Farmer registered new produce', user: 'John Doe', time: '2 minutes ago', type: 'farmer' },
    { id: 2, action: 'Wholesaler set fair pricing', user: 'Green Valley Co.', time: '15 minutes ago', type: 'wholesaler' },
    { id: 3, action: 'Retailer scanned QR code', user: 'Fresh Market', time: '1 hour ago', type: 'retailer' },
    { id: 4, action: 'Consumer viewed product journey', user: 'Sarah Wilson', time: '2 hours ago', type: 'consumer' },
    { id: 5, action: 'Quality inspection completed', user: 'Quality Inspector', time: '3 hours ago', type: 'system' }
  ]

  const pricingTrends = [
    { date: '2024-01-01', tomatoes: 2.50, lettuce: 1.80, carrots: 1.20 },
    { date: '2024-01-08', tomatoes: 2.65, lettuce: 1.85, carrots: 1.25 },
    { date: '2024-01-15', tomatoes: 2.80, lettuce: 1.90, carrots: 1.30 },
    { date: '2024-01-22', tomatoes: 2.95, lettuce: 1.95, carrots: 1.35 },
    { date: '2024-01-29', tomatoes: 3.10, lettuce: 2.00, carrots: 1.40 }
  ]

  const blockchainTransactions = [
    { id: 'tx001', type: 'Batch Registration', status: 'confirmed', timestamp: '2 min ago' },
    { id: 'tx002', type: 'Price Setting', status: 'pending', timestamp: '5 min ago' },
    { id: 'tx003', type: 'Quality Check', status: 'confirmed', timestamp: '12 min ago' },
    { id: 'tx004', type: 'Transfer', status: 'confirmed', timestamp: '1 hour ago' }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <Package className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-900">SupplyChain</span>
              </div>
              <div className="hidden md:flex items-center space-x-6">
                <Link to="/" className="text-gray-600 hover:text-gray-900 flex items-center space-x-1">
                  <User className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
                <Link to="/scan" className="text-gray-600 hover:text-gray-900 flex items-center space-x-1">
                  <QrCode className="h-4 w-4" />
                  <span>Scan QR</span>
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-400 hover:text-gray-600">
                <Bell className="h-5 w-5" />
              </button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-primary-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Farmer</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
          <div className="p-6">
            <nav className="space-y-2">
              <Link to="/dashboard" className="flex items-center space-x-3 px-3 py-2 bg-primary-50 text-primary-700 rounded-lg">
                <BarChart3 className="h-5 w-5" />
                <span className="font-medium">Dashboard</span>
              </Link>
              <Link to="/batches" className="flex items-center space-x-3 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                <Package className="h-5 w-5" />
                <span>Batches</span>
              </Link>
              <Link to="/farmers" className="flex items-center space-x-3 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                <User className="h-5 w-5" />
                <span>Farmers</span>
              </Link>
              <Link to="/wholesalers" className="flex items-center space-x-3 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                <Building className="h-5 w-5" />
                <span>Wholesalers</span>
              </Link>
              <Link to="/consumers" className="flex items-center space-x-3 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                <ShoppingCart className="h-5 w-5" />
                <span>Consumers</span>
              </Link>
              <Link to="/settings" className="flex items-center space-x-3 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                <Settings className="h-5 w-5" />
                <span>Settings</span>
              </Link>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
    <div className="space-y-8">
      {/* Header */}
              <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-sm p-6 text-white">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="text-primary-100 mt-2">Manage your agricultural produce batches</p>
                    <p className="text-primary-200 text-sm mt-1">
                      Welcome back! You have {batches.length} batch{batches.length !== 1 ? 'es' : ''} in your system.
                    </p>
        </div>
                  <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row gap-3">
                    <button 
                      onClick={refreshData}
                      className="bg-white/20 text-white hover:bg-white/30 font-medium py-2 px-4 rounded-lg transition-colors duration-200 inline-flex items-center"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh
                    </button>
                    <button 
                      onClick={exportData}
                      className="bg-white/20 text-white hover:bg-white/30 font-medium py-2 px-4 rounded-lg transition-colors duration-200 inline-flex items-center"
                    >
                      <DownloadIcon className="h-4 w-4 mr-2" />
                      Export
                    </button>
                    <Link to="/dashboard/new" className="bg-white text-primary-600 hover:bg-primary-50 font-medium py-2 px-4 rounded-lg transition-colors duration-200 inline-flex items-center">
          <Plus className="h-4 w-4 mr-2" />
          New Batch
        </Link>
      </div>
                </div>
              </div>

              {/* Search and Filter Bar */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Search */}
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <input
                        type="text"
                        placeholder="Search batches, produce, or location..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  
                  {/* Filters */}
                  <div className="flex gap-3">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="all">All Status</option>
                      <option value="REGISTERED">Registered</option>
                      <option value="IN_TRANSIT">In Transit</option>
                      <option value="AT_WHOLESALER">At Wholesaler</option>
                      <option value="AT_RETAILER">At Retailer</option>
                      <option value="SOLD_TO_CONSUMER">Sold</option>
                    </select>
                    
                    <select
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="all">All Time</option>
                      <option value="today">Today</option>
                      <option value="week">This Week</option>
                      <option value="month">This Month</option>
                    </select>
                    
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center"
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      More Filters
                    </button>
                  </div>
      </div>

                {/* Advanced Filters */}
                {showFilters && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Quality Grade</label>
                        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                          <option value="">All Grades</option>
                          <option value="A">Grade A</option>
                          <option value="B">Grade B</option>
                          <option value="C">Grade C</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Range</label>
                        <div className="flex gap-2">
                          <input type="number" placeholder="Min" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                          <input type="number" placeholder="Max" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                        <input type="text" placeholder="Filter by location" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Statistics Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { 
                    label: 'Total Farmers', 
                    value: analyticsData.totalFarmers, 
                    icon: User, 
                    color: 'text-blue-600',
                    bgColor: 'bg-blue-50',
                    change: '+5%',
                    changeType: 'positive'
                  },
                  { 
                    label: 'Total Batches', 
                    value: analyticsData.totalBatches, 
                    icon: Package, 
                    color: 'text-green-600',
                    bgColor: 'bg-green-50',
                    change: '+12%',
                    changeType: 'positive'
                  },
                  { 
                    label: 'Average Price ($)', 
                    value: analyticsData.averagePrice, 
                    icon: DollarSign, 
                    color: 'text-purple-600',
                    bgColor: 'bg-purple-50',
                    change: '+8%',
                    changeType: 'positive'
                  },
                  { 
                    label: 'Total Consumers', 
                    value: analyticsData.totalConsumers, 
                    icon: Users, 
                    color: 'text-orange-600',
                    bgColor: 'bg-orange-50',
                    change: '+15%',
                    changeType: 'positive'
                  }
                ].map((stat, index) => {
          const Icon = stat.icon
          return (
                    <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                        <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                          <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                          <p className={`text-xs mt-1 flex items-center ${stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                            {stat.changeType === 'positive' ? 
                              <ArrowUpRight className="h-3 w-3 mr-1" /> : 
                              <ArrowDownRight className="h-3 w-3 mr-1" />
                            }
                            {stat.change} from last month
                          </p>
                </div>
                        <div className={`p-3 rounded-lg ${stat.bgColor} ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

              {/* Weather and Notifications Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Weather Widget */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Weather Conditions</h3>
                    <Cloud className="h-5 w-5 text-gray-400" />
                  </div>
                  {weatherData && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="text-3xl">
                            {weatherData.condition === 'sunny' ? <Sun className="h-8 w-8 text-yellow-500" /> :
                             weatherData.condition === 'cloudy' ? <Cloud className="h-8 w-8 text-gray-500" /> :
                             <Droplets className="h-8 w-8 text-blue-500" />}
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-gray-900">{weatherData.temperature}°C</div>
                            <div className="text-sm text-gray-500 capitalize">{weatherData.condition}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Humidity</div>
                          <div className="text-lg font-semibold text-gray-900">{weatherData.humidity}%</div>
                        </div>
        </div>

                      <div className="space-y-2">
                        <div className="text-sm font-medium text-gray-700">3-Day Forecast</div>
                        {weatherData.forecast.map((day, index) => (
                          <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                            <span className="text-sm text-gray-600">{day.day}</span>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm text-gray-900">{day.temp}°C</span>
                              {day.condition === 'sunny' ? <Sun className="h-4 w-4 text-yellow-500" /> :
                               day.condition === 'cloudy' ? <Cloud className="h-4 w-4 text-gray-500" /> :
                               <Droplets className="h-4 w-4 text-blue-500" />}
                            </div>
          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Notifications Panel */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Notifications</h3>
                    <Bell className="h-5 w-5 text-gray-400" />
                  </div>
                  <div className="space-y-3">
                    {notifications.map((notification) => {
                      const Icon = notification.icon
                      return (
                        <div key={notification.id} className={`flex items-start space-x-3 p-3 rounded-lg ${
                          notification.type === 'success' ? 'bg-green-50 border border-green-200' :
                          notification.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
                          notification.type === 'info' ? 'bg-blue-50 border border-blue-200' :
                          'bg-gray-50 border border-gray-200'
                        }`}>
                          <div className={`flex-shrink-0 p-1 rounded-full ${
                            notification.type === 'success' ? 'bg-green-100' :
                            notification.type === 'warning' ? 'bg-yellow-100' :
                            notification.type === 'info' ? 'bg-blue-100' :
                            'bg-gray-100'
                          }`}>
                            <Icon className={`h-4 w-4 ${
                              notification.type === 'success' ? 'text-green-600' :
                              notification.type === 'warning' ? 'text-yellow-600' :
                              notification.type === 'info' ? 'text-blue-600' :
                              'text-gray-600'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">{notification.message}</p>
                            <p className="text-xs text-gray-500">{notification.time}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Batch Creation Over Time */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Batch Creation Over Time</h3>
                    <TrendingUp className="h-5 w-5 text-gray-400" />
                  </div>
                  <SimpleChart 
                    data={batchCreationData.map(item => ({ label: item.month, value: item.batches }))}
                    type="line"
                    height={200}
                    color="bg-primary-500"
                  />
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary-600">
                        {batchCreationData.reduce((sum, item) => sum + item.batches, 0)}
                      </div>
                      <div className="text-gray-500">Total Batches</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {Math.round(batchCreationData.reduce((sum, item) => sum + item.batches, 0) / batchCreationData.length)}
                      </div>
                      <div className="text-gray-500">Average/Month</div>
                    </div>
                  </div>
                </div>

                {/* Fair Pricing Distribution */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Fair Pricing by Wholesaler</h3>
                    <DollarSign className="h-5 w-5 text-gray-400" />
                  </div>
                  <SimpleChart 
                    data={pricingData.map(item => ({ label: item.wholesaler.split(' ')[0], value: item.price }))}
                    type="bar"
                    height={200}
                    color="bg-green-500"
                  />
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        ${(pricingData.reduce((sum, item) => sum + item.price, 0) / pricingData.length).toFixed(2)}
                      </div>
                      <div className="text-gray-500">Average Price</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {pricingData.length}
                      </div>
                      <div className="text-gray-500">Wholesalers</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Produce Type Distribution */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Produce Type Distribution</h3>
                  <Target className="h-5 w-5 text-gray-400" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {produceTypeData.map((item, index) => (
                    <div key={index} className="text-center">
                      <div className="relative w-24 h-24 mx-auto mb-3">
                        <div className={`w-24 h-24 rounded-full ${item.color} flex items-center justify-center text-white font-bold text-lg`}>
                          {item.percentage}%
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">{item.type}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity Feed */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
                  <Activity className="h-5 w-5 text-gray-400" />
                </div>
                <div className="space-y-4">
                  {activityFeed.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          activity.type === 'farmer' ? 'bg-green-100' :
                          activity.type === 'wholesaler' ? 'bg-blue-100' :
                          activity.type === 'retailer' ? 'bg-purple-100' :
                          activity.type === 'consumer' ? 'bg-orange-100' :
                          'bg-gray-100'
                        }`}>
                          {activity.type === 'farmer' ? <User className="h-4 w-4 text-green-600" /> :
                           activity.type === 'wholesaler' ? <Building className="h-4 w-4 text-blue-600" /> :
                           activity.type === 'retailer' ? <ShoppingCart className="h-4 w-4 text-purple-600" /> :
                           activity.type === 'consumer' ? <Users className="h-4 w-4 text-orange-600" /> :
                           <Zap className="h-4 w-4 text-gray-600" />}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900">
                          <span className="font-medium">{activity.user}</span> {activity.action}
                        </p>
                        <p className="text-xs text-gray-500">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing Trends */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Pricing Trends</h3>
                  <TrendingUp className="h-5 w-5 text-gray-400" />
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 text-sm font-medium text-gray-500">Date</th>
                        <th className="text-left py-2 text-sm font-medium text-gray-500">Tomatoes ($)</th>
                        <th className="text-left py-2 text-sm font-medium text-gray-500">Lettuce ($)</th>
                        <th className="text-left py-2 text-sm font-medium text-gray-500">Carrots ($)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pricingTrends.map((trend, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          <td className="py-2 text-sm text-gray-900">{new Date(trend.date).toLocaleDateString()}</td>
                          <td className="py-2 text-sm text-gray-900">${trend.tomatoes}</td>
                          <td className="py-2 text-sm text-gray-900">${trend.lettuce}</td>
                          <td className="py-2 text-sm text-gray-900">${trend.carrots}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Supply Chain Transparency */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Supply Chain Transparency</h3>
                  <Shield className="h-5 w-5 text-gray-400" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {blockchainTransactions.map((tx) => (
                    <div key={tx.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">{tx.type}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          tx.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">{tx.timestamp}</p>
                      <p className="text-xs text-gray-400 mt-1">TX: {tx.id}</p>
                    </div>
                  ))}
                    </div>
                  </div>

              {/* Recent Batches Table */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-900">Recent Batches</h2>
                    <Link to="/dashboard/batches" className="text-primary-600 hover:text-primary-700 font-medium">
                      View All
                    </Link>
                  </div>
                </div>
                <div className="p-6">
                  {/* Results Counter */}
                  <div className="mb-4 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Showing {filteredBatches.length} of {batches.length} batches
                      {searchTerm && ` for "${searchTerm}"`}
                    </div>
                    <div className="text-sm text-gray-500">
                      {statusFilter !== 'all' && `Status: ${statusFilter.replace('_', ' ')}`}
                      {dateFilter !== 'all' && ` • Time: ${dateFilter}`}
                    </div>
                  </div>
                  
                  {filteredBatches.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Package className="h-10 w-10 text-primary-600" />
                      </div>
                      {batches.length === 0 ? (
                        <>
                          <h3 className="text-xl font-semibold text-gray-900 mb-2">No batches yet</h3>
                          <p className="text-gray-600 mb-6 max-w-md mx-auto">
                            Get started by creating your first batch to begin tracking your agricultural produce through the supply chain.
                          </p>
                          <Link to="/dashboard/new" className="btn-primary text-lg px-6 py-3">
                            Create Your First Batch
                          </Link>
                        </>
                      ) : (
                        <>
                          <h3 className="text-xl font-semibold text-gray-900 mb-2">No batches found</h3>
                          <p className="text-gray-600 mb-6 max-w-md mx-auto">
                            Try adjusting your search terms or filters to find what you're looking for.
                          </p>
                          <button 
                            onClick={() => {
                              setSearchTerm('')
                              setStatusFilter('all')
                              setDateFilter('all')
                            }}
                            className="btn-outline text-lg px-6 py-3"
                          >
                            Clear Filters
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">BATCH ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PRODUCE</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">QUANTITY</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUS</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">HARVEST DATE</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {filteredBatches.map((batch) => (
                            <tr key={batch._id || batch.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
                                    <Package className="h-4 w-4 text-primary-600" />
                                  </div>
                                  <span className="text-sm font-medium text-gray-900">{batch.batchId}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{batch.produceType}</div>
                                  <div className="text-sm text-gray-500">{batch.location}</div>
              </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="text-sm text-gray-900">{batch.quantity} kg</span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={getStatusBadge(batch.status)}>
                                  {getStatusIcon(batch.status)}
                                  <span className="ml-1">{batch.status.replace('_', ' ')}</span>
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {new Date(batch.harvestDate).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <Link 
                                  to={`/batch/${batch.batchId}`}
                                  className="text-primary-600 hover:text-primary-900"
                                >
                                  View Details
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
          </div>
        )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Package className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Register Produce</h3>
                  <p className="text-gray-600 mb-4">Create a new batch of produce for tracking</p>
                  <Link to="/dashboard/new" className="btn-primary">
                    Register Now
                  </Link>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <QrCode className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Scan QR Code</h3>
                  <p className="text-gray-600 mb-4">Scan QR codes to track products</p>
                  <Link to="/scan" className="btn-outline">
                    Start Scanning
                  </Link>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Eye className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">View All Batches</h3>
                  <p className="text-gray-600 mb-4">Browse and manage all your batches</p>
                  <Link to="/batches" className="btn-outline">
                    View Batches
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard