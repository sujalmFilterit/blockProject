# 🔐 Test Credentials - AgriChain Supply Chain System

This document contains all the test credentials and user information for the AgriChain blockchain supply chain application.

## 👥 Test Users

### 🔧 Admin User
- **Email**: `admin@supplychain.com`
- **Password**: `admin123`
- **Role**: ADMIN
- **Features**:
  - Full system access
  - User management
  - System monitoring
  - Analytics dashboard
  - Batch oversight
  - Financial reporting

### 👨‍🌾 Farmer User
- **Email**: `farmer@test.com`
- **Password**: `password123`
- **Role**: FARMER
- **Features**:
  - Register new batches
  - Generate QR codes
  - Update harvest information
  - Set quality grades
  - Track batch journey

### 🏪 Wholesaler User
- **Email**: `wholesaler@test.com`
- **Password**: `password123`
- **Role**: WHOLESALER
- **Features**:
  - Verify batch authenticity
  - Set wholesale prices
  - Update batch status
  - Quality inspections
  - Inventory management

### 🛒 Retailer User
- **Email**: `retailer@test.com`
- **Password**: `password123`
- **Role**: RETAILER
- **Features**:
  - Scan QR codes
  - Set retail prices
  - Update inventory
  - Record sales
  - Customer interaction

### 👥 Consumer User
- **Email**: `consumer@test.com`
- **Password**: `password123`
- **Role**: CONSUMER
- **Features**:
  - View product history
  - Verify authenticity
  - Track origin
  - Rate products
  - Scan QR codes

## 🚀 Quick Start Guide

### 1. Start the Application
```bash
# Start all services
.\start-all.ps1

# Or manually:
# Terminal 1: Blockchain
cd packages/contracts
npx hardhat node

# Terminal 2: API Gateway
cd packages/api-gateway
node src/server-mongodb.js

# Terminal 3: Web Dashboard
cd packages/web-dashboard
npm run dev
```

### 2. Access the Application
- **Web Dashboard**: http://localhost:3001
- **API Gateway**: http://localhost:3000

### 3. Login with Test Credentials
Use any of the credentials above to test different user roles and features.

## 🔍 Testing Different Roles

### Admin Testing
1. Login with `admin@supplychain.com` / `admin123`
2. Access admin dashboard
3. View user management
4. Check system analytics
5. Monitor batch status

### Farmer Testing
1. Login with `farmer@test.com` / `password123`
2. Create new batch
3. Generate QR code
4. Update batch information
5. Track batch journey

### Wholesaler Testing
1. Login with `wholesaler@test.com` / `password123`
2. View available batches
3. Set wholesale prices
4. Update batch status
5. Perform quality checks

### Retailer Testing
1. Login with `retailer@test.com` / `password123`
2. Scan QR codes
3. Set retail prices
4. Update inventory
5. Record sales

### Consumer Testing
1. Login with `consumer@test.com` / `password123`
2. Scan QR codes
3. View product history
4. Verify authenticity
5. Track origin

## 🛠️ API Testing

### Test Admin User Creation
```bash
# Check if admin exists
curl -X GET http://localhost:3000/api/admin/check-admin

# Create admin if needed
curl -X POST http://localhost:3000/api/admin/create-admin
```

### Test User Login
```bash
# Login as admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@supplychain.com","password":"admin123"}'

# Login as farmer
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"farmer@test.com","password":"password123"}'
```

### Test Batch Operations
```bash
# Get all batches
curl -X GET http://localhost:3000/api/batches

# Get specific batch
curl -X GET http://localhost:3000/api/batches/BATCH001
```

## 🔧 Debug Endpoints

- `GET /api/health` - Check API health
- `GET /api/test-mongodb` - Test MongoDB connection
- `GET /api/admin/check-admin` - Check admin user status
- `GET /api/users` - Get all users (admin only)

## 📱 Mobile Testing

For mobile testing, ensure:
1. Use HTTPS or ngrok for camera access
2. Enable camera permissions
3. Test QR code scanning
4. Verify responsive design

## 🚨 Troubleshooting

### Common Issues

1. **"Invalid credentials" error**
   - Check if MongoDB is running
   - Verify user exists in database
   - Check API server logs

2. **"Route not found" error**
   - Make sure you're running `server-mongodb.js`
   - Check if API server is running on port 3000

3. **Camera not working**
   - Ensure HTTPS is enabled
   - Check browser permissions
   - Try different browsers

4. **Blockchain connection issues**
   - Make sure Hardhat node is running
   - Check port 8545 is available
   - Verify blockchain connection

## 📊 Sample Data

The system comes with pre-loaded sample data:
- **5 Test Users** (Admin, Farmer, Wholesaler, Retailer, Consumer)
- **Sample Batches** with QR codes
- **Mock Blockchain Data** for testing
- **Sample Analytics** and charts

## 🔐 Security Notes

- All passwords are stored in plain text for testing purposes
- In production, implement proper password hashing
- Use environment variables for sensitive data
- Enable HTTPS for production deployment

---

**Note**: These are test credentials for development and testing purposes only. Do not use these credentials in production environments.