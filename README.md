# 🌾 AgriChain - Blockchain Supply Chain Application

A comprehensive blockchain-based supply chain tracking system for agricultural produce, ensuring transparency, fair pricing, and quality assurance from farm to consumer.

## 🚀 Features

- **Complete Supply Chain Tracking**: Monitor produce from farm to consumer
- **QR Code Integration**: Easy scanning and verification at each stage
- **Fair Pricing Enforcement**: Blockchain-based pricing rules
- **Quality Assurance**: Track quality grades and certifications
- **Role-Based Access**: Different interfaces for farmers, transporters, wholesalers, retailers, and consumers
- **Admin Dashboard**: Comprehensive system monitoring and user management
- **Real-time Analytics**: Charts, trends, and insights
- **Mobile-Friendly**: Responsive design for all devices

## 🏗️ Architecture

### Tech Stack

- **Frontend**: React.js with Vite and Tailwind CSS
- **Backend**: Node.js with Express
- **Blockchain**: Solidity smart contracts on Ethereum (Hardhat)
- **Database**: MongoDB for off-chain data
- **Development**: Hardhat for smart contract development

### Components

- **Smart Contracts**: Supply chain logic and fair pricing
- **API Gateway**: RESTful API for frontend communication
- **Web Dashboard**: React-based user interface
- **QR Service**: QR code generation and scanning

## 📁 Project Structure

```
newsih/
├── packages/
│   ├── contracts/          # Solidity smart contracts
│   ├── api-gateway/        # Node.js/Express backend
│   ├── web-dashboard/      # React frontend
│   └── qr-service/         # QR code utilities
├── start-all.ps1           # PowerShell script to start all services
├── docker-compose.yml      # Development environment
├── nginx.conf              # Production reverse proxy
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)
- **MongoDB** (local installation or MongoDB Atlas)
- **Git**

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/sujalmFilterit/blockProject.git
   cd blockProject
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd packages/api-gateway && npm install
   cd ../web-dashboard && npm install
   cd ../contracts && npm install
   ```

3. **Configure environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB**
   - **Local MongoDB**: Make sure MongoDB is running on `mongodb://localhost:27017`
   - **MongoDB Atlas**: Update the connection string in `.env`

5. **Start all services**
   ```bash
   # Windows PowerShell
   .\start-all.ps1
   
   # Or manually start each service:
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

6. **Access the application**
   - **Web Dashboard**: http://localhost:3001
   - **API Gateway**: http://localhost:3000
   - **Blockchain Node**: http://localhost:8545

## 🔧 Manual Setup

### 1. Start Blockchain Node
```bash
cd packages/contracts
npx hardhat node
```
**Keep this terminal open** - the blockchain needs to keep running.

### 2. Start API Gateway
```bash
cd packages/api-gateway
node src/server-mongodb.js
```

### 3. Start Web Dashboard
```bash
cd packages/web-dashboard
npm run dev
```

## 👥 Test Credentials

The system comes with pre-configured test users for all roles:

| Role | Email | Password | Features |
|------|-------|----------|----------|
| **Admin** | `admin@supplychain.com` | `admin123` | Full system access, user management, analytics |
| **Farmer** | `farmer@test.com` | `password123` | Register batches, generate QR codes, track harvest |
| **Wholesaler** | `wholesaler@test.com` | `password123` | Verify batches, set wholesale prices, quality checks |
| **Retailer** | `retailer@test.com` | `password123` | Scan QR codes, set retail prices, manage inventory |
| **Consumer** | `consumer@test.com` | `password123` | View product history, verify authenticity |

## 📱 User Roles & Features

### 👨‍🌾 Farmers
- Register new produce batches
- Generate QR codes for tracking
- Update harvest information
- Set initial quality grades
- Track batch journey

### 🏪 Wholesalers
- Verify batch authenticity
- Set wholesale prices
- Update batch status
- Record quality inspections
- Manage inventory

### 🛒 Retailers
- Scan QR codes for retail information
- Set retail prices
- Update inventory status
- Record sales information
- Customer interaction

### 👥 Consumers
- Scan QR codes to view full history
- Verify product authenticity
- View quality information
- Track origin and journey
- Rate products

### 🔧 Admin
- User management and role assignment
- System monitoring and analytics
- Batch oversight and quality control
- Financial reporting and insights
- System configuration

## 🔐 Security Features

- **Role-based Access Control**: Smart contract-based permissions
- **Data Integrity**: Blockchain-verified records
- **Secure Authentication**: JWT-based authentication
- **Input Validation**: Comprehensive data validation
- **Audit Trail**: Complete transaction history

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/users` - Get all users (admin only)

### Batches
- `GET /api/batches` - List all batches
- `GET /api/batches/:id` - Get batch details
- `POST /api/batches` - Create new batch
- `PUT /api/batches/:id` - Update batch
- `GET /api/batches/:id/journey` - Get batch journey

### QR Codes
- `POST /api/qr/generate` - Generate QR code
- `POST /api/qr/scan` - Scan QR code

### Admin
- `POST /api/admin/create-admin` - Create admin user
- `GET /api/admin/check-admin` - Check if admin exists

## 🧪 Testing

### Test Smart Contracts
```bash
cd packages/contracts
npx hardhat test
```

### Test API
```bash
cd packages/api-gateway
# API will be available at http://localhost:3000
```

### Test Frontend
```bash
cd packages/web-dashboard
npm run dev
# Dashboard will be available at http://localhost:3001
```

## 🚀 Deployment

### Local Development
```bash
# Start all services
.\start-all.ps1

# Or use Docker
docker-compose up -d
```

### Production Deployment
1. Set up MongoDB Atlas or production MongoDB
2. Configure environment variables
3. Deploy smart contracts to mainnet/testnet
4. Set up reverse proxy (nginx)
5. Configure SSL certificates

## 🔧 Troubleshooting

### Common Issues

1. **"Route not found" error**
   - Make sure you're running `server-mongodb.js` not `server.js`
   - Check if MongoDB is connected

2. **"Invalid credentials" for admin**
   - Admin user is created automatically on first run
   - Check MongoDB connection
   - Use the debug endpoint: `GET /api/admin/check-admin`

3. **Camera not working in QR Scanner**
   - Ensure HTTPS is enabled for camera access
   - Check browser permissions
   - Try different browsers

4. **Blockchain node not starting**
   - Make sure port 8545 is available
   - Check if Hardhat is installed: `npx hardhat --version`

### Debug Endpoints
- `GET /api/health` - Check API health
- `GET /api/test-mongodb` - Test MongoDB connection
- `GET /api/admin/check-admin` - Check admin user status

## 📈 Features Overview

### Dashboard Features
- **Statistics Summary**: Total farmers, batches, average prices
- **Analytics Charts**: Batch creation trends, pricing distribution
- **Activity Feed**: Real-time system updates
- **Pricing Trends**: Historical price analysis
- **Weather Widget**: Current conditions and forecast
- **Notifications**: Real-time alerts and updates
- **Search & Filter**: Advanced batch filtering
- **Quick Actions**: Common tasks shortcuts

### Admin Features
- **User Management**: Create, edit, delete users
- **System Monitoring**: Performance metrics
- **Data Analytics**: Comprehensive reporting
- **Batch Oversight**: Quality control and monitoring
- **Financial Insights**: Revenue and pricing analysis

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the troubleshooting section above
- Review the API documentation

## 🙏 Acknowledgments

- Ethereum Foundation for blockchain infrastructure
- Hardhat team for development tools
- React team for the frontend framework
- MongoDB team for database solutions
- Tailwind CSS for styling framework

---

**AgriChain** - Bringing transparency to agricultural supply chains through blockchain technology.

## 🔗 Links

- **GitHub Repository**: https://github.com/sujalmFilterit/blockProject.git
- **Live Demo**: http://localhost:3001 (after setup)
- **API Documentation**: http://localhost:3000/health

---

*Built with ❤️ for transparent and fair agricultural supply chains.*