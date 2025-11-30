// src/context/Web3Context.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { ethers } from "ethers";
import { 
  BLOCKCHAIN_CONFIG, 
  STORAGE_KEYS, 
  CONTRACT_ADDRESSES, 
  CONTRACT_ABIS 
} from "../utils/constants";
import { CONTRACT_ABIS as IMPORTED_ABIS } from "../utils/contractABIs";

const Web3Context = createContext();

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error("useWeb3 must be used within Web3Provider");
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);
  
  // New State for Contracts
  const [contracts, setContracts] = useState({
    dailyLimitManager: null,
    purchaseAgreementManager: null,
    invoiceVerification: null,
    fraudDetection: null,
    zkVerifier: null,
    simpleReceiptImages: null
  });

  // Check if wallet is already connected on mount
  useEffect(() => {
    checkConnection();

    if (window.ethereum) {
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChainChanged);
      }
    };
  }, []);

  // Load user role from localStorage
  useEffect(() => {
    const savedRole = localStorage.getItem(STORAGE_KEYS.USER_ROLE);
    if (savedRole) {
      setUserRole(savedRole);
    }
  }, []);

  // Helper: Initialize Contract Instances
  const initializeContracts = (signerOrProvider) => {
    try {
      if (!signerOrProvider) {
        console.warn("⚠️ Signer/Provider not available");
        return;
      }

      // Validate contract addresses
      const validateAddress = (addr, name) => {
        if (!addr || addr.startsWith("0xYour") || addr.length !== 42) {
          console.warn(`⚠️ Invalid or placeholder address for ${name}: ${addr}`);
          return false;
        }
        return true;
      };

      const contractsToInit = {};

      // Initialize each contract with validation
      if (validateAddress(CONTRACT_ADDRESSES.DAILY_LIMIT_MANAGER, "DAILY_LIMIT_MANAGER")) {
        contractsToInit.dailyLimitManager = new ethers.Contract(
          CONTRACT_ADDRESSES.DAILY_LIMIT_MANAGER,
          IMPORTED_ABIS.DAILY_LIMIT_MANAGER,
          signerOrProvider
        );
      }

      if (validateAddress(CONTRACT_ADDRESSES.PURCHASE_AGREEMENT_MANAGER, "PURCHASE_AGREEMENT_MANAGER")) {
        contractsToInit.purchaseAgreementManager = new ethers.Contract(
          CONTRACT_ADDRESSES.PURCHASE_AGREEMENT_MANAGER,
          IMPORTED_ABIS.PURCHASE_AGREEMENT_MANAGER,
          signerOrProvider
        );
      }

      if (validateAddress(CONTRACT_ADDRESSES.INVOICE_VERIFICATION, "INVOICE_VERIFICATION")) {
        contractsToInit.invoiceVerification = new ethers.Contract(
          CONTRACT_ADDRESSES.INVOICE_VERIFICATION,
          IMPORTED_ABIS.ENHANCED_INVOICE_VERIFICATION,
          signerOrProvider
        );
      }

      if (validateAddress(CONTRACT_ADDRESSES.FRAUD_DETECTION, "FRAUD_DETECTION")) {
        contractsToInit.fraudDetection = new ethers.Contract(
          CONTRACT_ADDRESSES.FRAUD_DETECTION,
          IMPORTED_ABIS.FRAUD_DETECTION,
          signerOrProvider
        );
      }

      if (validateAddress(CONTRACT_ADDRESSES.ZK_VERIFIER, "ZK_VERIFIER")) {
        contractsToInit.zkVerifier = new ethers.Contract(
          CONTRACT_ADDRESSES.ZK_VERIFIER,
          IMPORTED_ABIS.ZK_INVOICE_VERIFIER,
          signerOrProvider
        );
      }

      if (validateAddress(CONTRACT_ADDRESSES.SIMPLE_RECEIPT_IMAGES, "SIMPLE_RECEIPT_IMAGES")) {
        contractsToInit.simpleReceiptImages = new ethers.Contract(
          CONTRACT_ADDRESSES.SIMPLE_RECEIPT_IMAGES,
          IMPORTED_ABIS.SIMPLE_RECEIPT_IMAGES,
          signerOrProvider
        );
      } else {
        console.warn("⚠️ SimpleReceiptImages not initialized - address is placeholder");
        contractsToInit.simpleReceiptImages = null;
      }
      
      setContracts({
        dailyLimitManager: contractsToInit.dailyLimitManager || null,
        purchaseAgreementManager: contractsToInit.purchaseAgreementManager || null,
        invoiceVerification: contractsToInit.invoiceVerification || null,
        fraudDetection: contractsToInit.fraudDetection || null,
        zkVerifier: contractsToInit.zkVerifier || null,
        simpleReceiptImages: contractsToInit.simpleReceiptImages || null,
      });

      const initializedCount = Object.values(contractsToInit).filter(c => c !== null).length;
      console.log(`✅ Contracts Initialized: ${initializedCount}/6`);
    } catch (err) {
      console.error("❌ Failed to initialize contracts:", err);
      setContracts({
        dailyLimitManager: null,
        purchaseAgreementManager: null,
        invoiceVerification: null,
        fraudDetection: null,
        zkVerifier: null,
        simpleReceiptImages: null,
      });
    }
  };

  const checkConnection = async () => {
    if (!window.ethereum) return;

    try {
      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });

      if (accounts.length > 0) {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        const network = await provider.getNetwork();

        setAccount(accounts[0]);
        setProvider(provider);
        setSigner(signer);
        setChainId(network.chainId);
        
        // Initialize Contracts with Signer
        initializeContracts(signer);
      }
    } catch (err) {
      console.error("Error checking connection:", err);
    }
  };

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      disconnect();
    } else {
      setAccount(accounts[0]);
      localStorage.setItem(STORAGE_KEYS.WALLET_ADDRESS, accounts[0]);
      // Re-initialize might be needed if signer changes, typically handled by page reload on chain change
      window.location.reload(); 
    }
  };

  const handleChainChanged = () => {
    window.location.reload();
  };

  const connectWallet = async (walletType = "metamask") => {
    setIsConnecting(true);
    setError(null);

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask is not installed. Please install the MetaMask extension.");
      }

      // First, check if MetaMask is already connected to some accounts
      let accounts = [];
      try {
        accounts = await window.ethereum.request({
          method: "eth_accounts",
        });
        console.log("Existing accounts:", accounts);
      } catch (checkErr) {
        console.warn("Could not check existing accounts:", checkErr);
      }

      // If no accounts exist, request connection
      if (!accounts || accounts.length === 0) {
        console.log("No existing accounts, requesting account access...");
        accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        });
      }

      if (!accounts || accounts.length === 0) {
        throw new Error(
          "No MetaMask accounts found. Please create an account in MetaMask first or ensure you are logged in."
        );
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const network = await provider.getNetwork();

      console.log("Connected account:", accounts[0]);
      console.log("Connected network chain ID:", network.chainId);

      if (network.chainId !== BLOCKCHAIN_CONFIG.CHAIN_ID) {
        console.log(`Switching from chain ${network.chainId} to ${BLOCKCHAIN_CONFIG.CHAIN_ID}...`);
        try {
          await switchNetwork();
        } catch (switchError) {
          throw new Error(
            `Please manually switch to Lisk Sepolia Testnet in MetaMask. Current chain: ${network.chainId}, Expected: ${BLOCKCHAIN_CONFIG.CHAIN_ID}`
          );
        }
      }

      setAccount(accounts[0]);
      setProvider(provider);
      setSigner(signer);
      setChainId(network.chainId);
      localStorage.setItem(STORAGE_KEYS.WALLET_ADDRESS, accounts[0]);

      // CRITICAL: Initialize contracts immediately after connection
      initializeContracts(signer);

      console.log("✅ Wallet connected successfully:", accounts[0]);
      return { success: true, account: accounts[0] };
    } catch (err) {
      console.error("❌ Error connecting wallet:", err);
      let errorMessage = err.message;
      
      if (err.code === 4001) {
        errorMessage = "You rejected the connection request. Please try again and approve the connection.";
      } else if (err.code === 4902) {
        errorMessage = "Lisk Sepolia network not found in MetaMask. Please add it manually.";
      } else if (err.message?.includes("wallet must has at least one account")) {
        errorMessage = "MetaMask has no accounts. Please create or import an account in MetaMask first.";
      }
      
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsConnecting(false);
    }
  };

  // DEBUG: Connect using private key for testing
  const connectWithPrivateKey = async (privateKey) => {
    setIsConnecting(true);
    setError(null);

    try {
      if (!privateKey) {
        throw new Error("Private key is required");
      }

      // Create a provider for Lisk Sepolia
      const provider = new ethers.providers.JsonRpcProvider(
        BLOCKCHAIN_CONFIG.RPC_URL,
        BLOCKCHAIN_CONFIG.CHAIN_ID
      );

      // Create a wallet from private key
      const wallet = new ethers.Wallet(privateKey, provider);
      const userAddress = wallet.address;

      console.log("🔑 Connecting with private key...");
      console.log("📍 Account:", userAddress);

      // Get network info
      const network = await provider.getNetwork();
      console.log("🌐 Network Chain ID:", network.chainId);

      if (network.chainId !== BLOCKCHAIN_CONFIG.CHAIN_ID) {
        throw new Error(
          `Wrong network. Connected to chain ${network.chainId}, expected ${BLOCKCHAIN_CONFIG.CHAIN_ID} (Lisk Sepolia)`
        );
      }

      // Set state
      setAccount(userAddress);
      setProvider(provider);
      setSigner(wallet);
      setChainId(network.chainId);
      localStorage.setItem(STORAGE_KEYS.WALLET_ADDRESS, userAddress);

      // Initialize contracts with wallet signer
      initializeContracts(wallet);

      console.log("✅ Connected with private key successfully:", userAddress);
      return { success: true, account: userAddress };
    } catch (err) {
      console.error("❌ Error connecting with private key:", err);
      const errorMessage = err.message || "Failed to connect with private key";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsConnecting(false);
    }
  };

  const switchNetwork = async () => {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: ethers.utils.hexValue(BLOCKCHAIN_CONFIG.CHAIN_ID) }],
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        await addNetwork();
      } else {
        throw switchError;
      }
    }
  };

  const addNetwork = async () => {
    try {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: ethers.utils.hexValue(BLOCKCHAIN_CONFIG.CHAIN_ID),
            chainName: BLOCKCHAIN_CONFIG.NETWORK_NAME,
            nativeCurrency: BLOCKCHAIN_CONFIG.CURRENCY,
            rpcUrls: [BLOCKCHAIN_CONFIG.RPC_URL],
            blockExplorerUrls: [BLOCKCHAIN_CONFIG.EXPLORER_URL],
          },
        ],
      });
    } catch (addError) {
      throw new Error("Failed to add network to wallet");
    }
  };

  const disconnect = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setUserRole(null);
    setContracts({
      dailyLimitManager: null,
      purchaseAgreementManager: null,
      invoiceVerification: null,
      fraudDetection: null,
      zkVerifier: null,
      simpleReceiptImages: null
    });
    localStorage.removeItem(STORAGE_KEYS.WALLET_ADDRESS);
    localStorage.removeItem(STORAGE_KEYS.USER_ROLE);
  };

  const selectRole = (role) => {
    setUserRole(role);
    localStorage.setItem(STORAGE_KEYS.USER_ROLE, role);
  };

  // ============ CONTRACT INTERACTION METHODS ============

  /**
   * DAILY LIMIT MANAGER METHODS
   */
  const setDailyLimit = async (categoryName, limitAmount) => {
    try {
      if (!contracts.dailyLimitManager || !signer) throw new Error("Contract not initialized");
      const tx = await contracts.dailyLimitManager.connect(signer).setCategoryLimit(categoryName, limitAmount);
      const receipt = await tx.wait();
      console.log(`✅ Daily Limit Set: ${categoryName} = ${limitAmount}`);
      return receipt;
    } catch (err) {
      console.error("❌ Error setting daily limit:", err);
      throw err;
    }
  };

  const checkCategoryLimit = async (categoryName, amount) => {
    try {
      if (!contracts.dailyLimitManager) throw new Error("Contract not initialized");
      const isAvailable = await contracts.dailyLimitManager.checkLimitAvailable(categoryName, amount);
      return isAvailable;
    } catch (err) {
      console.error("❌ Error checking limit:", err);
      throw err;
    }
  };

  const getCurrentSpending = async (categoryName) => {
    try {
      if (!contracts.dailyLimitManager) throw new Error("Contract not initialized");
      const spending = await contracts.dailyLimitManager.getCurrentDaySpending(categoryName);
      return spending.toString();
    } catch (err) {
      console.error("❌ Error getting current spending:", err);
      throw err;
    }
  };

  const getCategoryLimit = async (categoryName) => {
    try {
      if (!contracts.dailyLimitManager) throw new Error("Contract not initialized");
      const category = await contracts.dailyLimitManager.getCategoryInfo(categoryName);
      return category;
    } catch (err) {
      console.error("❌ Error getting category limit:", err);
      throw err;
    }
  };

  /**
   * PURCHASE AGREEMENT MANAGER METHODS
   */
  const createAgreementOnChain = async (agreementData) => {
    try {
      if (!contracts.purchaseAgreementManager || !signer) throw new Error("Contract not initialized");
      
      const tx = await contracts.purchaseAgreementManager.connect(signer).createAgreementDraft(
        agreementData.agreementId,
        agreementData.vendorAddress,
        agreementData.vendorName,
        agreementData.category,
        agreementData.itemName,
        agreementData.specifications,
        agreementData.pricePerUnit,
        agreementData.totalQuantity,
        agreementData.startDate,
        agreementData.endDate,
        agreementData.paymentTerms,
        agreementData.milestones || [],
        agreementData.contractDocumentHash
      );
      
      const receipt = await tx.wait();
      console.log(`✅ Agreement Created on-chain: ${agreementData.agreementId}`);
      return receipt;
    } catch (err) {
      console.error("❌ Error creating agreement:", err);
      throw err;
    }
  };

  const vendorApproveAgreement = async (agreementId) => {
    try {
      if (!contracts.purchaseAgreementManager || !signer) throw new Error("Contract not initialized");
      const tx = await contracts.purchaseAgreementManager.connect(signer).vendorApproveAgreement(agreementId);
      const receipt = await tx.wait();
      console.log(`✅ Agreement Approved by Vendor: ${agreementId}`);
      return receipt;
    } catch (err) {
      console.error("❌ Error approving agreement:", err);
      throw err;
    }
  };

  const cfoApproveAgreement = async (agreementId) => {
    try {
      if (!contracts.purchaseAgreementManager || !signer) throw new Error("Contract not initialized");
      const tx = await contracts.purchaseAgreementManager.connect(signer).cfoApproveAgreement(agreementId);
      const receipt = await tx.wait();
      console.log(`✅ Agreement Approved by CFO: ${agreementId}`);
      return receipt;
    } catch (err) {
      console.error("❌ Error CFO approving agreement:", err);
      throw err;
    }
  };

  const getAgreementDetails = async (agreementId) => {
    try {
      if (!contracts.purchaseAgreementManager) throw new Error("Contract not initialized");
      const details = await contracts.purchaseAgreementManager.getAgreementDetails(agreementId);
      return details;
    } catch (err) {
      console.error("❌ Error fetching agreement details:", err);
      throw err;
    }
  };

  const checkAgreementValidity = async (agreementId) => {
    try {
      if (!contracts.purchaseAgreementManager) throw new Error("Contract not initialized");
      const isValid = await contracts.purchaseAgreementManager.checkAgreementValidity(agreementId);
      return isValid;
    } catch (err) {
      console.error("❌ Error checking agreement validity:", err);
      throw err;
    }
  };

  /**
   * INVOICE VERIFICATION METHODS
   */
  const submitInvoiceOnChain = async (invoiceData) => {
    try {
      if (!contracts.invoiceVerification || !signer) throw new Error("Contract not initialized");
      
      const tx = await contracts.invoiceVerification.connect(signer).submitInvoice(
        invoiceData.invoiceId,
        invoiceData.agreementId,
        invoiceData.invoiceNumber,
        invoiceData.invoiceDate,
        invoiceData.deliveryDate,
        invoiceData.quantity,
        invoiceData.pricePerUnit,
        invoiceData.milestoneNumber || 0,
        invoiceData.invoiceScanHash,
        invoiceData.deliveryNoteHash,
        invoiceData.photoHashes || []
      );
      
      const receipt = await tx.wait();
      console.log(`✅ Invoice Submitted on-chain: ${invoiceData.invoiceId}`);
      return receipt;
    } catch (err) {
      console.error("❌ Error submitting invoice:", err);
      throw err;
    }
  };

  const validateInvoiceOnChain = async (invoiceId) => {
    try {
      if (!contracts.invoiceVerification) throw new Error("Contract not initialized");
      const result = await contracts.invoiceVerification.validateInvoice(invoiceId);
      return { isValid: result[0], errors: result[1] };
    } catch (err) {
      console.error("❌ Error validating invoice:", err);
      throw err;
    }
  };

  const cfoApproveInvoice = async (invoiceId, approvalReason) => {
    try {
      if (!contracts.invoiceVerification || !signer) throw new Error("Contract not initialized");
      const tx = await contracts.invoiceVerification.connect(signer).cfoApproveInvoice(invoiceId, approvalReason);
      const receipt = await tx.wait();
      console.log(`✅ Invoice Approved by CFO: ${invoiceId}`);
      return receipt;
    } catch (err) {
      console.error("❌ Error approving invoice:", err);
      throw err;
    }
  };

  const cfoRejectInvoice = async (invoiceId, rejectionReason) => {
    try {
      if (!contracts.invoiceVerification || !signer) throw new Error("Contract not initialized");
      const tx = await contracts.invoiceVerification.connect(signer).cfoRejectInvoice(invoiceId, rejectionReason);
      const receipt = await tx.wait();
      console.log(`✅ Invoice Rejected: ${invoiceId}`);
      return receipt;
    } catch (err) {
      console.error("❌ Error rejecting invoice:", err);
      throw err;
    }
  };

  const getInvoiceStatus = async (invoiceId) => {
    try {
      if (!contracts.invoiceVerification) throw new Error("Contract not initialized");
      const status = await contracts.invoiceVerification.getInvoiceStatus(invoiceId);
      return status;
    } catch (err) {
      console.error("❌ Error fetching invoice status:", err);
      throw err;
    }
  };

  /**
   * FRAUD DETECTION METHODS
   */
  const getFraudAlerts = async () => {
    try {
      if (!contracts.fraudDetection) throw new Error("Contract not initialized");
      const alerts = await contracts.fraudDetection.getFraudAlerts();
      return alerts;
    } catch (err) {
      console.error("❌ Error fetching fraud alerts:", err);
      throw err;
    }
  };

  const getUserFraudHistory = async (userAddress) => {
    try {
      if (!contracts.fraudDetection) throw new Error("Contract not initialized");
      const history = await contracts.fraudDetection.getUserFraudHistory(userAddress);
      return history;
    } catch (err) {
      console.error("❌ Error fetching fraud history:", err);
      throw err;
    }
  };

  const markFraudAlertAsInvestigated = async (alertId, investigationNotes) => {
    try {
      if (!contracts.fraudDetection || !signer) throw new Error("Contract not initialized");
      const tx = await contracts.fraudDetection.connect(signer).markAsInvestigated(alertId, investigationNotes);
      const receipt = await tx.wait();
      console.log(`✅ Fraud Alert Investigated: ${alertId}`);
      return receipt;
    } catch (err) {
      console.error("❌ Error investigating fraud alert:", err);
      throw err;
    }
  };

  /**
   * ZK VERIFIER METHODS
   */
  const verifyZKProof = async (invoiceId, proof, publicInputs) => {
    try {
      if (!contracts.zkVerifier || !signer) throw new Error("Contract not initialized");
      const tx = await contracts.zkVerifier.connect(signer).verifyInvoiceProof(invoiceId, proof, publicInputs);
      const receipt = await tx.wait();
      console.log(`✅ ZK Proof Verified: ${invoiceId}`);
      return receipt;
    } catch (err) {
      console.error("❌ Error verifying ZK proof:", err);
      throw err;
    }
  };

  const isZKProofVerified = async (invoiceId) => {
    try {
      if (!contracts.zkVerifier) throw new Error("Contract not initialized");
      const isVerified = await contracts.zkVerifier.isInvoiceVerified(invoiceId);
      return isVerified;
    } catch (err) {
      console.error("❌ Error checking ZK proof verification:", err);
      throw err;
    }
  };

  const value = {
    account,
    provider,
    signer,
    chainId,
    contracts,
    isConnecting,
    error,
    userRole,
    isConnected: !!account,
    connectWallet,
    connectWithPrivateKey,
    disconnect,
    selectRole,
    switchNetwork,
    // Daily Limit Manager
    setDailyLimit,
    checkCategoryLimit,
    getCurrentSpending,
    getCategoryLimit,
    // Purchase Agreement Manager
    createAgreementOnChain,
    vendorApproveAgreement,
    cfoApproveAgreement,
    getAgreementDetails,
    checkAgreementValidity,
    // Invoice Verification
    submitInvoiceOnChain,
    validateInvoiceOnChain,
    cfoApproveInvoice,
    cfoRejectInvoice,
    getInvoiceStatus,
    // Fraud Detection
    getFraudAlerts,
    getUserFraudHistory,
    markFraudAlertAsInvestigated,
    // ZK Verifier
    verifyZKProof,
    isZKProofVerified,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
};