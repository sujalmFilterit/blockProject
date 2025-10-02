const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Starting contract deployment...\n");

  // Get the contract factories
  const SupplyChain = await ethers.getContractFactory("SupplyChain");
  const Pricing = await ethers.getContractFactory("Pricing");

  console.log("📦 Deploying SupplyChain contract...");
  const supplyChain = await SupplyChain.deploy();
  await supplyChain.waitForDeployment();
  const supplyChainAddress = await supplyChain.getAddress();
  console.log(`✅ SupplyChain deployed to: ${supplyChainAddress}`);

  console.log("📦 Deploying Pricing contract...");
  const pricing = await Pricing.deploy();
  await pricing.waitForDeployment();
  const pricingAddress = await pricing.getAddress();
  console.log(`✅ Pricing deployed to: ${pricingAddress}`);

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log(`\n👤 Deploying contracts with account: ${deployer.address}`);

  // Get account balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 Account balance: ${ethers.formatEther(balance)} ETH`);

  // Setup roles for testing
  console.log("\n🔐 Setting up roles for testing...");
  
  // Get some test accounts
  const accounts = await ethers.getSigners();
  const farmer = accounts[1];
  const transporter = accounts[2];
  const wholesaler = accounts[3];
  const retailer = accounts[4];
  const government = accounts[5];

  console.log(`👨‍🌾 Farmer: ${farmer.address}`);
  console.log(`🚛 Transporter: ${transporter.address}`);
  console.log(`🏪 Wholesaler: ${wholesaler.address}`);
  console.log(`🛒 Retailer: ${retailer.address}`);
  console.log(`🏛️ Government: ${government.address}`);

  // Grant roles in SupplyChain contract
  const FARMER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("FARMER_ROLE"));
  const TRANSPORTER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("TRANSPORTER_ROLE"));
  const WHOLESALER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("WHOLESALER_ROLE"));
  const RETAILER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("RETAILER_ROLE"));
  const GOVERNMENT_ROLE = ethers.keccak256(ethers.toUtf8Bytes("GOVERNMENT_ROLE"));

  console.log("\n🔑 Granting roles in SupplyChain contract...");
  await supplyChain.grantRole(FARMER_ROLE, farmer.address);
  await supplyChain.grantRole(TRANSPORTER_ROLE, transporter.address);
  await supplyChain.grantRole(WHOLESALER_ROLE, wholesaler.address);
  await supplyChain.grantRole(RETAILER_ROLE, retailer.address);
  await supplyChain.grantRole(GOVERNMENT_ROLE, government.address);

  // Grant roles in Pricing contract
  console.log("🔑 Granting roles in Pricing contract...");
  await pricing.grantRole(GOVERNMENT_ROLE, government.address);
  await pricing.grantRole(WHOLESALER_ROLE, wholesaler.address);
  await pricing.grantRole(RETAILER_ROLE, retailer.address);

  console.log("\n✅ All roles granted successfully!");

  // Test contract functionality
  console.log("\n🧪 Testing contract functionality...");
  
  // Test batch registration
  console.log("📝 Testing batch registration...");
  const tx = await supplyChain.connect(farmer).registerBatch(
    "Tomatoes",
    ethers.parseUnits("1000", 0), // 1000 kg
    Math.floor(Date.now() / 1000) - 86400, // 1 day ago
    "Farm A, California",
    "A",
    "QmTestHash123"
  );
  await tx.wait();
  console.log("✅ Test batch registered successfully!");

  // Get the batch
  const batch = await supplyChain.getBatch(1);
  console.log(`📦 Batch ID: ${batch.batchId}`);
  console.log(`🌱 Produce Type: ${batch.produceType}`);
  console.log(`📊 Quantity: ${ethers.formatUnits(batch.quantity, 0)} kg`);
  console.log(`⭐ Quality Grade: ${batch.qualityGrade}`);

  console.log("\n🎉 Contract deployment and testing completed successfully!");
  console.log("\n📋 Deployment Summary:");
  console.log(`   - SupplyChain Contract: ${supplyChainAddress}`);
  console.log(`   - Pricing Contract: ${pricingAddress}`);
  console.log(`   - Network: ${await ethers.provider.getNetwork().then(n => n.name)}`);
  console.log(`   - Chain ID: ${(await ethers.provider.getNetwork()).chainId}`);

  console.log("\n🔧 Environment Variables to add:");
  console.log(`   SUPPLY_CHAIN_CONTRACT_ADDRESS=${supplyChainAddress}`);
  console.log(`   PRICING_CONTRACT_ADDRESS=${pricingAddress}`);
  console.log(`   BLOCKCHAIN_RPC_URL=http://localhost:8545`);

  console.log("\n🚀 Blockchain is ready for use!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
