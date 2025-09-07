const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying contracts to Base Sepolia...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Get account balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  // Deploy VoiceID721
  console.log("\nDeploying VoiceID721...");
  const VoiceID721 = await ethers.getContractFactory("VoiceID721");
  const voiceID = await VoiceID721.deploy();
  await voiceID.waitForDeployment();
  
  const voiceIDAddress = await voiceID.getAddress();
  console.log("VoiceID721 deployed to:", voiceIDAddress);

  // Deploy GamiXPBridge
  console.log("\nDeploying GamiXPBridge...");
  const GamiXPBridge = await ethers.getContractFactory("GamiXPBridge");
  const gamiXP = await GamiXPBridge.deploy();
  await gamiXP.waitForDeployment();
  
  const gamiXPAddress = await gamiXP.getAddress();
  console.log("GamiXPBridge deployed to:", gamiXPAddress);

  // Save deployment info
  const deploymentInfo = {
    network: "baseSepolia",
    VoiceID721: {
      address: voiceIDAddress,
      deployer: deployer.address
    },
    GamiXPBridge: {
      address: gamiXPAddress,
      deployer: deployer.address
    },
    timestamp: new Date().toISOString()
  };

  console.log("\n=== Deployment Summary ===");
  console.log("Network: Base Sepolia");
  console.log("VoiceID721:", voiceIDAddress);
  console.log("GamiXPBridge:", gamiXPAddress);
  console.log("Deployer:", deployer.address);
  
  // Save to file for reference
  const fs = require('fs');
  fs.writeFileSync(
    './deployment.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("\nDeployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });