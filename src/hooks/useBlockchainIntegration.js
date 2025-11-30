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

  // ============ DAILY LIMIT METHODS ============
  
  const setDailyLimit = useCallback(
    async (categoryName, limitAmount) => {
      if (!contractService) {
        const err = "Contract service not initialized";
        setError(err);
        return { success: false, error: err };
      }
      try {
        setIsLoading(true);
        setError(null);
        const result = await contractService.setDailyLimit(categoryName, limitAmount);
        return result;
      } catch (err) {
        const errorMsg = parseContractError(err);
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setIsLoading(false);
      }
    },
    [contractService]
  );

  const checkCategoryLimit = useCallback(
    async (categoryName, amount) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.checkCategoryLimit(categoryName, amount);
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  const getCurrentSpending = useCallback(
    async (categoryName) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.getCurrentSpending(categoryName);
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  const getCategoryInfo = useCallback(
    async (categoryName) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.getCategoryInfo(categoryName);
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  // ============ AGREEMENT METHODS ============

  const createAgreement = useCallback(
    async (agreementId, vendorAddress, vendorName, category, itemName, specifications, pricePerUnit, quantity, startDate, endDate, paymentTerms, docHash) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        setIsLoading(true);
        setError(null);
        setTxHash(null);

        const agreementData = {
          agreementId,
          vendorAddress: vendorAddress || account,
          vendorName,
          category,
          itemName,
          specifications,
          pricePerUnit,
          totalQuantity: quantity,
          startDate: Math.floor(startDate),
          endDate: Math.floor(endDate),
          paymentTerms,
          contractDocumentHash: docHash,
        };

        console.log("📝 Creating agreement on-chain...", agreementId);
        const result = await contractService.createAgreement(agreementData);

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
        console.error("❌ Agreement creation failed:", err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [contractService, account]
  );

  const approveAgreement = useCallback(
    async (agreementId) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        setIsLoading(true);
        setError(null);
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

  const rejectAgreement = useCallback(
    async (agreementId, reason) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        setIsLoading(true);
        const result = await contractService.vendorRejectAgreement(agreementId, reason);
        setTxHash(result.txHash);
        return result;
      } catch (err) {
        const errorMsg = parseContractError(err);
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setIsLoading(false);
      }
    },
    [contractService]
  );

  const cfoApproveAgreement = useCallback(
    async (agreementId) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        setIsLoading(true);
        setError(null);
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

  const getAgreementDetails = useCallback(
    async (agreementId) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.getAgreementDetails(agreementId);
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  const getAgreementStatus = useCallback(
    async (agreementId) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.getAgreementStatus(agreementId);
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  // ============ INVOICE METHODS ============

  const submitInvoice = useCallback(
    async (invoiceId, agreementId, invoiceNumber, invoiceDate, deliveryDate, quantity, pricePerUnit, milestone, scanHash, deliveryHash) => {
      if (!contractService) {
        setError("Contract service not initialized");
        return null;
      }

      try {
        setIsLoading(true);
        setError(null);

        const invoiceData = {
          invoiceId,
          agreementId,
          invoiceNumber,
          invoiceDate: Math.floor(invoiceDate),
          deliveryDate: Math.floor(deliveryDate),
          quantity: parseInt(quantity),
          pricePerUnit: parseInt(pricePerUnit),
          milestoneNumber: parseInt(milestone),
          invoiceScanHash: scanHash,
          deliveryNoteHash: deliveryHash,
          photoHashes: [],
        };

        console.log("📄 Submitting invoice on-chain...", invoiceId);
        const result = await contractService.submitInvoice(invoiceData);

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
        console.error("❌ Invoice submission failed:", err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [contractService]
  );

  const validateInvoice = useCallback(
    async (invoiceId) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.validateInvoiceOnChain(invoiceId);
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  const getInvoiceStatus = useCallback(
    async (invoiceId) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.getInvoiceStatus(invoiceId);
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  // ============ FRAUD METHODS ============

  const getFraudAlerts = useCallback(
    async () => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.getFraudAlerts();
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  const getUserFraudHistory = useCallback(
    async (userAddress) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.getUserFraudHistory(userAddress || account);
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService, account]
  );

  const markFraudInvestigated = useCallback(
    async (alertId, notes) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        const result = await contractService.markFraudAlertAsInvestigated(alertId, notes);
        setTxHash(result.txHash);
        return result;
      } catch (err) {
        const errorMsg = parseContractError(err);
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
    },
    [contractService]
  );

  // ============ NFT METHODS ============

  const storeReceiptImage = useCallback(
    async (imageCID) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        setIsLoading(true);
        setError(null);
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
  );

  const getReceiptImageCID = useCallback(
    async (tokenId) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        return await contractService.getReceiptImageCID(tokenId);
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  const getReceiptNFTMetadata = useCallback(
    async (tokenId) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        return await contractService.getReceiptNFTMetadata(tokenId);
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService]
  );

  const getReceiptNFTBalance = useCallback(
    async (userAddress) => {
      if (!contractService) {
        return { success: false, error: "Service not initialized" };
      }
      try {
        return await contractService.getReceiptNFTBalance(userAddress || account);
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [contractService, account]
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

    // Daily Limit Methods
    setDailyLimit,
    checkCategoryLimit,
    getCurrentSpending,
    getCategoryInfo,

    // Agreement Methods
    createAgreement,
    approveAgreement,
    rejectAgreement,
    cfoApproveAgreement,
    getAgreementDetails,
    getAgreementStatus,

    // Invoice Methods
    submitInvoice,
    validateInvoice,
    getInvoiceStatus,

    // Fraud Methods
    getFraudAlerts,
    getUserFraudHistory,
    markFraudInvestigated,

    // NFT Methods
    storeReceiptImage,
    getReceiptImageCID,
    getReceiptNFTMetadata,
    getReceiptNFTBalance,

    // Utils
    clearError: () => setError(null),
    clearTxHash: () => setTxHash(null),
  };
};

export default useBlockchainIntegration;
