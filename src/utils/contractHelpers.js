// src/utils/contractHelpers.js
// Helper utilities for smart contract operations

import { ethers } from "ethers";

/**
 * Validate Ethereum address format
 */
export const isValidAddress = (address) => {
  try {
    return ethers.utils.isAddress(address);
  } catch {
    return false;
  }
};

/**
 * Convert address to checksummed address
 */
export const getChecksumAddress = (address) => {
  try {
    return ethers.utils.getAddress(address);
  } catch {
    return null;
  }
};

/**
 * Format large numbers to readable format
 */
export const formatAmount = (amount, decimals = 18) => {
  try {
    return ethers.utils.formatUnits(amount, decimals);
  } catch {
    return "0";
  }
};

/**
 * Parse readable amount to Wei/smallest unit
 */
export const parseAmount = (amount, decimals = 18) => {
  try {
    return ethers.utils.parseUnits(amount.toString(), decimals);
  } catch {
    return ethers.BigNumber.from(0);
  }
};

/**
 * Convert timestamp to Date object
 */
export const timestampToDate = (timestamp) => {
  try {
    const ts = typeof timestamp === "number" ? timestamp : Number(timestamp);
    return new Date(ts * 1000);
  } catch {
    return null;
  }
};

/**
 * Convert Date to Unix timestamp
 */
export const dateToTimestamp = (date) => {
  try {
    return Math.floor(new Date(date).getTime() / 1000);
  } catch {
    return 0;
  }
};

/**
 * Shorten Ethereum address for display (0x1234...5678)
 */
export const shortenAddress = (address, chars = 4) => {
  try {
    const checksummed = ethers.utils.getAddress(address);
    return `${checksummed.substring(0, chars + 2)}...${checksummed.substring(42 - chars)}`;
  } catch {
    return address;
  }
};

/**
 * Check if contract address is valid deployment
 */
export const isValidContractAddress = async (provider, address) => {
  try {
    const code = await provider.getCode(address);
    return code !== "0x";
  } catch {
    return false;
  }
};

/**
 * Get network name from chain ID
 */
export const getNetworkName = (chainId) => {
  const networks = {
    1: "Ethereum Mainnet",
    5: "Goerli Testnet",
    11155111: "Sepolia Testnet",
    137: "Polygon Mainnet",
    80001: "Polygon Mumbai",
    56: "BSC Mainnet",
    97: "BSC Testnet",
    43114: "Avalanche C-Chain",
    43113: "Avalanche Fuji Testnet",
    4202: "Lisk Sepolia",
  };
  return networks[chainId] || `Chain ID: ${chainId}`;
};

/**
 * Validate contract addresses exist and are correctly initialized
 */
export const validateContractAddresses = (addresses) => {
  const requiredAddresses = [
    "DAILY_LIMIT_MANAGER",
    "PURCHASE_AGREEMENT_MANAGER",
    "FRAUD_DETECTION",
    "ZK_VERIFIER",
    "INVOICE_VERIFICATION",
  ];

  const missing = [];
  const invalid = [];

  for (const key of requiredAddresses) {
    if (!addresses[key]) {
      missing.push(key);
    } else if (!isValidAddress(addresses[key])) {
      invalid.push(`${key}: ${addresses[key]}`);
    }
  }

  return {
    isValid: missing.length === 0 && invalid.length === 0,
    missing,
    invalid,
  };
};

/**
 * Parse contract transaction error and provide user-friendly message
 */
export const parseContractError = (error) => {
  if (!error) return "Unknown error occurred";

  const errorMessage = error.message || error.toString();

  // Common contract errors
  if (errorMessage.includes("insufficient funds")) {
    return "Insufficient funds for transaction";
  }
  if (errorMessage.includes("nonce too low")) {
    return "Transaction nonce too low - try again";
  }
  if (errorMessage.includes("Already approved")) {
    return "Already approved by this role";
  }
  if (errorMessage.includes("execution reverted")) {
    const match = errorMessage.match(/reverted: (.*?)(?:\n|$)/);
    if (match) return `Transaction failed: ${match[1]}`;
    return "Transaction reverted - validation failed";
  }
  if (errorMessage.includes("User denied")) {
    return "User rejected the transaction";
  }
  if (errorMessage.includes("pending")) {
    return "Transaction pending - please wait";
  }

  return errorMessage.substring(0, 200);
};

/**
 * Create agreement data object for contract submission
 */
export const createAgreementPayload = (formData) => {
  return {
    agreementId: formData.agreementId,
    vendorAddress: formData.vendorAddress,
    vendorName: formData.vendorName,
    category: formData.category,
    itemName: formData.itemName,
    specifications: formData.specifications,
    pricePerUnit: parseAmount(formData.pricePerUnit, 0),
    totalQuantity: Math.floor(formData.totalQuantity),
    startDate: dateToTimestamp(formData.startDate),
    endDate: dateToTimestamp(formData.endDate),
    paymentTerms: formData.paymentTerms,
    milestones: formData.milestones || [],
    contractDocumentHash: formData.contractDocumentHash,
  };
};

/**
 * Create invoice data object for contract submission
 */
export const createInvoicePayload = (formData) => {
  return {
    invoiceId: formData.invoiceId,
    agreementId: formData.agreementId,
    invoiceNumber: formData.invoiceNumber,
    invoiceDate: dateToTimestamp(formData.invoiceDate),
    deliveryDate: dateToTimestamp(formData.deliveryDate),
    quantity: Math.floor(formData.quantity),
    pricePerUnit: parseAmount(formData.pricePerUnit, 0),
    milestoneNumber: formData.milestoneNumber || 0,
    invoiceScanHash: formData.invoiceScanHash,
    deliveryNoteHash: formData.deliveryNoteHash,
    photoHashes: formData.photoHashes || [],
  };
};

/**
 * Wait and retry for function with exponential backoff
 */
export const retryAsync = async (fn, maxRetries = 3, delay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
};

/**
 * Monitor transaction on blockchain
 */
export const monitorTransaction = async (provider, txHash, onUpdate) => {
  try {
    const receipt = await provider.waitForTransaction(txHash);
    
    if (receipt.status === 1) {
      onUpdate({ status: "confirmed", receipt });
      return receipt;
    } else {
      onUpdate({ status: "failed", receipt });
      throw new Error("Transaction failed");
    }
  } catch (error) {
    onUpdate({ status: "error", error: error.message });
    throw error;
  }
};

/**
 * Estimate gas for contract transaction
 */
export const estimateGas = async (contractMethod, ...args) => {
  try {
    const gasEstimate = await contractMethod.estimateGas(...args);
    return {
      estimate: gasEstimate.toString(),
      estimateWithBuffer: gasEstimate.mul(120).div(100).toString(), // +20% buffer
    };
  } catch (error) {
    console.error("Gas estimation error:", error);
    return { estimate: "0", estimateWithBuffer: "0", error: error.message };
  }
};

/**
 * Check if address is CFO (from stored role)
 */
export const isCFO = (userRole) => userRole?.toLowerCase() === "cfo";

/**
 * Check if address is Vendor
 */
export const isVendor = (userRole) => userRole?.toLowerCase() === "vendor";

/**
 * Check if address is Finance Team
 */
export const isFinanceTeam = (userRole) => userRole?.toLowerCase() === "finance";

/**
 * Format contract event data for display
 */
export const formatEventData = (eventName, eventData) => {
  const formatted = { ...eventData };
  
  // Convert BigNumbers to strings
  for (const key in formatted) {
    if (formatted[key]?.toString && typeof formatted[key].toString === "function") {
      formatted[key] = formatted[key].toString();
    }
  }
  
  return formatted;
};

/**
 * Generate agreement ID
 */
export const generateAgreementId = (count) => {
  const year = new Date().getFullYear();
  return `AGR-${year}-${String(count + 1).padStart(3, "0")}`;
};

/**
 * Generate invoice ID
 */
export const generateInvoiceId = (count) => {
  const year = new Date().getFullYear();
  return `INV-${year}-${String(count + 1).padStart(4, "0")}`;
};

/**
 * Generate receipt ID
 */
export const generateReceiptId = (count) => {
  const year = new Date().getFullYear();
  return `RCP-${year}-${String(count + 1).padStart(4, "0")}`;
};

export default {
  isValidAddress,
  getChecksumAddress,
  formatAmount,
  parseAmount,
  timestampToDate,
  dateToTimestamp,
  shortenAddress,
  isValidContractAddress,
  getNetworkName,
  validateContractAddresses,
  parseContractError,
  createAgreementPayload,
  createInvoicePayload,
  retryAsync,
  monitorTransaction,
  estimateGas,
  isCFO,
  isVendor,
  isFinanceTeam,
  formatEventData,
  generateAgreementId,
  generateInvoiceId,
  generateReceiptId,
};
