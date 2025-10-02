import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import FarmerDashboard from './pages/FarmerDashboard'
import WholesalerDashboard from './pages/WholesalerDashboard'
import RetailerDashboard from './pages/RetailerDashboard'
import ConsumerDashboard from './pages/ConsumerDashboard'
import AdminDashboard from './pages/AdminDashboard'
import BatchDetails from './pages/BatchDetails'
import NewBatch from './pages/NewBatch'
import QRScanner from './pages/QRScanner'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Settings from './pages/Settings'

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userData.token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const getDashboardComponent = (role) => {
    switch (role) {
      case 'FARMER':
        return <FarmerDashboard />;
      case 'WHOLESALER':
        return <WholesalerDashboard />;
      case 'RETAILER':
        return <RetailerDashboard />;
      case 'CONSUMER':
        return <ConsumerDashboard />;
      case 'ADMIN':
        return <AdminDashboard />;
      default:
        return <Dashboard />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={handleLogout} />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route 
            path="/dashboard" 
            element={
              user ? getDashboardComponent(user.role) : <Navigate to="/login" />
            } 
          />
          <Route path="/dashboard/new" element={<NewBatch />} />
          <Route path="/batch/:id" element={<BatchDetails />} />
          <Route path="/scan" element={<QRScanner />} />
          <Route 
            path="/profile" 
            element={
              user ? <Profile /> : <Navigate to="/login" />
            } 
          />
          <Route 
            path="/settings" 
            element={
              user ? <Settings /> : <Navigate to="/login" />
            } 
          />
          <Route 
            path="/login" 
            element={
              user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />
            } 
          />
          <Route 
            path="/register" 
            element={
              user ? <Navigate to="/dashboard" /> : <Register onLogin={handleLogin} />
            } 
          />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
