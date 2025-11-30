#!/usr/bin/env node

// Setup script to add wallet as finance team member on contracts
// Run: node setup-finance-team.js

import { ethers } from "ethers";
import dotenv from "dotenv";

dotenv.config();

const RPC_URL = "https://rpc.sepolia-api.lisk.com";
const PRIVATE_KEY = process.env.PRIVATE_KEY; // CFO private key
const USER_WALLET = "0x745ACf2267C21daef4A9A5719363d2ea0cD487e8"; // Your test wallet

const CONTRACT_ADDRESSES = {
  PURCHASE_AGREEMENT_MANAGER: "0x855499Cf21CB94b9Ee3F1b2B7d60457572e7e6c3",
  INVOICE_VERIFICATION: "0x980e46c1Ec1621a48c7F577e1c5C6A2DBB89CC58",
};

// Minimal ABI with just the functions we need
const PURCHASE_AGREEMENT_ABI = [
  "function addFinanceTeam(address _financeMember) external",
];

const INVOICE_VERIFICATION_ABI = [
  "function addFinanceTeam(address _financeMember) external",
];

async function setupFinanceTeam() {
  try {
    if (!PRIVATE_KEY) {
      console.error("❌ PRIVATE_KEY not set in .env file");
      console.log("Get the CFO private key from the contract deployment output");
      process.exit(1);
    }

    const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
    const signer = new ethers.Wallet(PRIVATE_KEY, provider);

    console.log(`📝 CFO Signer: ${signer.address}`);
    console.log(`👤 Adding wallet: ${USER_WALLET}`);
    console.log("");

    // Add to PurchaseAgreementManager
    console.log("⏳ Adding to PurchaseAgreementManager...");
    const purchaseAgreementManager = new ethers.Contract(
      CONTRACT_ADDRESSES.PURCHASE_AGREEMENT_MANAGER,
      PURCHASE_AGREEMENT_ABI,
      signer
    );

    let tx = await purchaseAgreementManager.addFinanceTeam(USER_WALLET);
    let receipt = await tx.wait();
    console.log(`✅ Added to PurchaseAgreementManager`);
    console.log(`   TxHash: ${receipt.transactionHash}`);
    console.log("");

    // Add to InvoiceVerification
    console.log("⏳ Adding to InvoiceVerification...");
    const invoiceVerification = new ethers.Contract(
      CONTRACT_ADDRESSES.INVOICE_VERIFICATION,
      INVOICE_VERIFICATION_ABI,
      signer
    );

    tx = await invoiceVerification.addFinanceTeam(USER_WALLET);
    receipt = await tx.wait();
    console.log(`✅ Added to InvoiceVerification`);
    console.log(`   TxHash: ${receipt.transactionHash}`);
    console.log("");

    console.log("✅ SETUP COMPLETE!");
    console.log("");
    console.log("You can now:");
    console.log("  - Create agreements");
    console.log("  - Submit invoices");
    console.log("  - Approve items as finance team");
    console.log("");
    console.log("Go to: http://localhost:3000/test/contracts");
  } catch (error) {
    console.error("❌ Setup failed:", error.message);
    process.exit(1);
  }
}

setupFinanceTeam();
