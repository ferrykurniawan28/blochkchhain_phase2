// src/hooks/useBlockchainIntegration.js
// Custom hook for blockchain operations in components

import { useEffect, useState, useCallback } from "react";
import { useWeb3 } from "../context/Web3Context";
import ContractService from "../services/contractService";
import { parseContractError, shortenAddress } from "../utils/contractHelpers";

export const useBlockchainIntegration = () => {
  const { contracts, signer, account, isConnected } = useWeb3();
  const [contractService, setContractService] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [txHash, setTxHash] = useState(null);
  const [txConfirmed, setTxConfirmed] = useState(false);

  // Initialize ContractService
  useEffect(() => {
    if (contracts && signer && isConnected) {
      const service = new ContractService(contracts, signer);
      setContractService(service);
      console.log("✅ ContractService initialized");
    }
  }, [contracts, signer, isConnected]);

  // Create Agreement
  const createAgreement = useCallback(
    async (agreementData) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        setIsLoading(true);
        setError(null);
        setTxHash(null);
        setTxConfirmed(false);

        console.log("📝 Creating agreement on-chain...", agreementData);
        const result = await contractService.createAgreement(agreementData);

        if (result.success) {
          setTxHash(result.txHash);
          setTxConfirmed(true);
          
          // Sync to backend
          await fetch("http://localhost:4000/api/contracts/sync-agreement", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              agreementId: agreementData.agreementId,
              txHash: result.txHash,
              blockNumber: result.receipt.blockNumber,
            }),
          });

          return result;
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        const errorMsg = parseContractError(err);
        setError(errorMsg);
        console.error("❌ Agreement creation failed:", err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [contractService]
  );

  // Approve Agreement (as Vendor)
  const approveAgreement = useCallback(
    async (agreementId) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        setIsLoading(true);
        setError(null);
        setTxHash(null);

        console.log("✅ Approving agreement as vendor...", agreementId);
        const result = await contractService.vendorApproveAgreement(agreementId);

        if (result.success) {
          setTxHash(result.txHash);
          setTxConfirmed(true);
          return result;
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        const errorMsg = parseContractError(err);
        setError(errorMsg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [contractService]
  );

  // CFO Approve Agreement
  const cfoApproveAgreement = useCallback(
    async (agreementId) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        setIsLoading(true);
        setError(null);
        setTxHash(null);

        console.log("👨‍💼 CFO approving agreement...", agreementId);
        const result = await contractService.cfoApproveAgreement(agreementId);

        if (result.success) {
          setTxHash(result.txHash);
          setTxConfirmed(true);
          return result;
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        const errorMsg = parseContractError(err);
        setError(errorMsg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [contractService]
  );

  // Submit Invoice
  const submitInvoice = useCallback(
    async (invoiceData) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        setIsLoading(true);
        setError(null);
        setTxHash(null);
        setTxConfirmed(false);

        console.log("📄 Submitting invoice on-chain...", invoiceData);
        const result = await contractService.submitInvoice(invoiceData);

        if (result.success) {
          setTxHash(result.txHash);
          setTxConfirmed(true);

          // Sync to backend
          await fetch("http://localhost:4000/api/contracts/sync-invoice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              invoiceId: invoiceData.invoiceId,
              txHash: result.txHash,
              blockNumber: result.receipt.blockNumber,
            }),
          });

          return result;
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        const errorMsg = parseContractError(err);
        setError(errorMsg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [contractService]
  );

  // CFO Approve Invoice
  const approveInvoice = useCallback(
    async (invoiceId, approvalReason) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        setIsLoading(true);
        setError(null);
        setTxHash(null);

        console.log("✅ CFO approving invoice...", invoiceId);
        const result = await contractService.cfoApproveInvoice(invoiceId, approvalReason);

        if (result.success) {
          setTxHash(result.txHash);
          setTxConfirmed(true);
          return result;
        } else {
          throw new Error(result.error);
        }
      } catch (err) {
        const errorMsg = parseContractError(err);
        setError(errorMsg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [contractService]
  );

  // Check Category Limit
  const checkLimit = useCallback(
    async (categoryName, amount) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        const result = await contractService.checkCategoryLimit(categoryName, amount);
        return result.isAvailable;
      } catch (err) {
        console.error("Error checking limit:", err);
        return null;
      }
    },
    [contractService]
  );

  // Get Invoice Status
  const getInvoiceStatus = useCallback(
    async (invoiceId) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        const result = await contractService.getInvoiceStatus(invoiceId);
        return result.data;
      } catch (err) {
        console.error("Error fetching invoice status:", err);
        return null;
      }
    },
    [contractService]
  );

  // Get Fraud Alerts
  const getFraudAlerts = useCallback(async () => {
    if (!contractService) {
      setError("Contract service not initialized");
      return null;
    }

    try {
      const result = await contractService.getFraudAlerts();
      return result.data;
    } catch (err) {
      console.error("Error fetching fraud alerts:", err);
      return null;
    }
  }, [contractService]);

  // Listen to Events
  const listenToAgreementEvents = useCallback(
    (callback) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return;
      }
      contractService.listenToAgreementCreated(callback);
    },
    [contractService]
  );

  const listenToInvoiceEvents = useCallback(
    (callback) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return;
      }
      contractService.listenToInvoiceSubmitted(callback);
    },
    [contractService]
  );

  const listenToFraudEvents = useCallback(
    (callback) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return;
      }
      contractService.listenToFraudDetected(callback);
    },
    [contractService]
  );

  // Cleanup listeners on unmount
  useEffect(() => {
    return () => {
      if (contractService) {
        contractService.removeAllListeners();
      }
    };
  }, [contractService]);

  return {
    // State
    isLoading,
    error,
    txHash,
    txConfirmed,
    account: account ? shortenAddress(account) : null,
    isConnected,

    // Agreement Methods
    createAgreement,
    approveAgreement,
    cfoApproveAgreement,

    // Invoice Methods
    submitInvoice,
    approveInvoice,
    getInvoiceStatus,

    // Limit Methods
    checkLimit,

    // Fraud Methods
    getFraudAlerts,

    // NFT Minting Methods 🎭
    storeReceiptImage: useCallback(
      async (imageCID) => {
        if (!contractService) {
          setError("Contract service not initialized");
          return { success: false, error: "Service not ready" };
        }
        setIsLoading(true);
        try {
          const result = await contractService.storeReceiptImage(imageCID);
          if (result.success) {
            setTxHash(result.txHash);
            setTxConfirmed(true);
          }
          return result;
        } catch (err) {
          const errorMsg = err.message || "Failed to mint NFT";
          setError(errorMsg);
          return { success: false, error: errorMsg };
        } finally {
          setIsLoading(false);
        }
      },
      [contractService]
    ),

    getReceiptImageCID: useCallback(
      async (tokenId) => {
        if (!contractService) {
          setError("Contract service not initialized");
          return { success: false, error: "Service not ready" };
        }
        try {
          return await contractService.getReceiptImageCID(tokenId);
        } catch (err) {
          setError(err.message);
          return { success: false, error: err.message };
        }
      },
      [contractService]
    ),

    getReceiptNFTMetadata: useCallback(
      async (tokenId) => {
        if (!contractService) {
          setError("Contract service not initialized");
          return { success: false, error: "Service not ready" };
        }
        try {
          return await contractService.getReceiptNFTMetadata(tokenId);
        } catch (err) {
          setError(err.message);
          return { success: false, error: err.message };
        }
      },
      [contractService]
    ),

    getReceiptNFTBalance: useCallback(
      async (address) => {
        if (!contractService) {
          setError("Contract service not initialized");
          return { success: false, error: "Service not ready" };
        }
        try {
          return await contractService.getReceiptNFTBalance(address);
        } catch (err) {
          setError(err.message);
          return { success: false, error: err.message };
        }
      },
      [contractService]
    ),

    // Event Listeners
    listenToAgreementEvents,
    listenToInvoiceEvents,
    listenToFraudEvents,

    // Utils
    clearError: () => setError(null),
    clearTxHash: () => setTxHash(null),
  };
};

export default useBlockchainIntegration;
