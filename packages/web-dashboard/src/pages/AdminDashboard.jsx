import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  Users, Package, TrendingUp, AlertTriangle, Shield, Settings, 
  BarChart3, Activity, Eye, Edit, Trash2, Plus, Search, Filter,
  Download, RefreshCw, Bell, Globe, Database, Server, Lock,
  UserCheck, UserX, Ban, CheckCircle, XCircle, Clock, DollarSign
} from 'lucide-react'

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBatches: 0,
    activeUsers: 0,
    systemHealth: 'healthy'
  })
  const [users, setUsers] = useState([])
  const [batches, setBatches] = useState([])
  const [systemLogs, setSystemLogs] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRole, setSelectedRole] = useState('all')

  useEffect(() => {
    fetchAdminData()
  }, [])

  const fetchAdminData = async () => {
    try {
      // Fetch users
      const usersResponse = await fetch('http://localhost:3000/api/users')
      const usersData = await usersResponse.json()
      
      // Fetch batches
      const batchesResponse = await fetch('http://localhost:3000/api/batches')
      const batchesData = await batchesResponse.json()
      
      if (usersData.success) {
        setUsers(usersData.data || [])
        setStats(prev => ({
          ...prev,
          totalUsers: usersData.data?.length || 0,
          activeUsers: usersData.data?.filter(user => user.isActive !== false).length || 0
        }))
      }
      
      if (batchesData.success) {
        setBatches(batchesData.data || [])
        setStats(prev => ({
          ...prev,
          totalBatches: batchesData.data?.length || 0
        }))
      }

      // Generate system logs
      generateSystemLogs()
      
    } catch (error) {
      console.error('Error fetching admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateSystemLogs = () => {
    const logs = [
      { id: 1, type: 'info', message: 'System startup completed', timestamp: new Date(), user: 'System' },
      { id: 2, type: 'success', message: 'Database connection established', timestamp: new Date(), user: 'System' },
      { id: 3, type: 'warning', message: 'High memory usage detected', timestamp: new Date(), user: 'System' },
      { id: 4, type: 'error', message: 'Failed login attempt from unknown IP', timestamp: new Date(), user: 'Security' },
      { id: 5, type: 'info', message: 'New user registration: farmer@test.com', timestamp: new Date(), user: 'System' },
      { id: 6, type: 'success', message: 'Batch BATCH001 status updated', timestamp: new Date(), user: 'System' }
    ]
    setSystemLogs(logs)
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = selectedRole === 'all' || user.role === selectedRole
    return matchesSearch && matchesRole
  })

  const handleUserAction = async (userId, action) => {
    try {
      // Simulate API call
      console.log(`Performing ${action} on user ${userId}`)
      // In real implementation, make API call to update user
      alert(`${action} action performed on user`)
    } catch (error) {
      console.error(`Error performing ${action}:`, error)
    }
  }

  const exportData = (type) => {
    const data = type === 'users' ? users : batches
    const csvContent = [
      Object.keys(data[0] || {}),
      ...data.map(item => Object.values(item))
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${type}-export-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading admin dashboard...</p>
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
                <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-900">Admin Panel</span>
              </div>
              <div className="hidden md:flex items-center space-x-6">
                <Link to="/dashboard" className="text-gray-600 hover:text-gray-900 flex items-center space-x-1">
                  <BarChart3 className="h-4 w-4" />
                  <span>Overview</span>
                </Link>
                <Link to="/users" className="text-gray-600 hover:text-gray-900 flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>Users</span>
                </Link>
                <Link to="/system" className="text-gray-600 hover:text-gray-900 flex items-center space-x-1">
                  <Server className="h-4 w-4" />
                  <span>System</span>
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-400 hover:text-gray-600 relative">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                  <Shield className="h-4 w-4 text-red-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">Admin</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-lg shadow-sm p-6 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                <p className="text-red-100 mt-2">System administration and management</p>
                <p className="text-red-200 text-sm mt-1">
                  Monitor users, batches, and system health across the entire supply chain
                </p>
              </div>
              <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={() => fetchAdminData()}
                  className="bg-white/20 text-white hover:bg-white/30 font-medium py-2 px-4 rounded-lg transition-colors duration-200 inline-flex items-center"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </button>
                <button 
                  onClick={() => exportData('users')}
                  className="bg-white/20 text-white hover:bg-white/30 font-medium py-2 px-4 rounded-lg transition-colors duration-200 inline-flex items-center"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </button>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { 
                label: 'Total Users', 
                value: stats.totalUsers, 
                icon: Users, 
                color: 'text-blue-600',
                bgColor: 'bg-blue-50',
                change: '+5%'
              },
              { 
                label: 'Total Batches', 
                value: stats.totalBatches, 
                icon: Package, 
                color: 'text-green-600',
                bgColor: 'bg-green-50',
                change: '+12%'
              },
              { 
                label: 'Active Users', 
                value: stats.activeUsers, 
                icon: UserCheck, 
                color: 'text-purple-600',
                bgColor: 'bg-purple-50',
                change: '+8%'
              },
              { 
                label: 'System Health', 
                value: stats.systemHealth, 
                icon: Shield, 
                color: 'text-green-600',
                bgColor: 'bg-green-50',
                change: '100%'
              }
            ].map((stat, index) => {
              const Icon = stat.icon
              return (
                <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                      <p className="text-xs text-green-600 mt-1 flex items-center">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {stat.change} from last week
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

          {/* System Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* System Health */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">System Health</h3>
                <Server className="h-5 w-5 text-gray-400" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Database</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Connected
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">API Server</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Running
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Blockchain</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Synced
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Storage</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    <Clock className="h-3 w-3 mr-1" />
                    85% Used
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
                <Activity className="h-5 w-5 text-gray-400" />
              </div>
              <div className="space-y-3">
                {systemLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 p-1 rounded-full ${
                      log.type === 'success' ? 'bg-green-100' :
                      log.type === 'warning' ? 'bg-yellow-100' :
                      log.type === 'error' ? 'bg-red-100' :
                      'bg-blue-100'
                    }`}>
                      {log.type === 'success' ? <CheckCircle className="h-3 w-3 text-green-600" /> :
                       log.type === 'warning' ? <AlertTriangle className="h-3 w-3 text-yellow-600" /> :
                       log.type === 'error' ? <XCircle className="h-3 w-3 text-red-600" /> :
                       <Activity className="h-3 w-3 text-blue-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{log.message}</p>
                      <p className="text-xs text-gray-500">{log.timestamp.toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* User Management */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Search className="h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="all">All Roles</option>
                    <option value="FARMER">Farmers</option>
                    <option value="WHOLESALER">Wholesalers</option>
                    <option value="RETAILER">Retailers</option>
                    <option value="CONSUMER">Consumers</option>
                    <option value="ADMIN">Admins</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user._id || user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                            <Users className="h-4 w-4 text-primary-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          user.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                          user.role === 'FARMER' ? 'bg-green-100 text-green-800' :
                          user.role === 'WHOLESALER' ? 'bg-blue-100 text-blue-800' :
                          user.role === 'RETAILER' ? 'bg-purple-100 text-purple-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Active
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.location || 'Not specified'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleUserAction(user._id || user.id, 'view')}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleUserAction(user._id || user.id, 'edit')}
                            className="text-green-600 hover:text-green-900"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleUserAction(user._id || user.id, 'suspend')}
                            className="text-yellow-600 hover:text-yellow-900"
                          >
                            <Ban className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleUserAction(user._id || user.id, 'delete')}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Manage Users</h3>
              <p className="text-gray-600 mb-4">Add, edit, or remove user accounts</p>
              <button className="btn-primary">
                User Management
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Settings className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">System Settings</h3>
              <p className="text-gray-600 mb-4">Configure system parameters and preferences</p>
              <button className="btn-outline">
                System Config
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Database className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Database Tools</h3>
              <p className="text-gray-600 mb-4">Backup, restore, and maintain database</p>
              <button className="btn-outline">
                Database Tools
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
