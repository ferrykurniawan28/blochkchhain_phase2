// src/services/contractService.js
// Centralized service for all smart contract interactions
// Handles contract calls, event listening, and transaction monitoring

import { ethers } from "ethers";

class ContractService {
  constructor(contracts, signer) {
    this.contracts = contracts;
    this.signer = signer;
    this.listeners = new Map();
  }

  /**
   * ============ DAILY LIMIT MANAGER OPERATIONS ============
   */

  async setDailyLimit(categoryName, limitAmount) {
    try {
      if (!this.contracts.dailyLimitManager) {
        throw new Error("DailyLimitManager contract not initialized. Please check contract address in constants.js");
      }
      if (!this.signer) {
        throw new Error("Signer not available. Please connect wallet.");
      }

      const tx = await this.contracts.dailyLimitManager
        .connect(this.signer)
        .setCategoryLimit(categoryName, limitAmount);
      
      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Daily Limit Set: ${categoryName} = ${limitAmount}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error setting daily limit:", error);
      return { success: false, error: error.message };
    }
  }

  async checkCategoryLimit(categoryName, amount) {
    try {
      if (!this.contracts.dailyLimitManager) {
        throw new Error("DailyLimitManager contract not initialized");
      }
      const isAvailable = await this.contracts.dailyLimitManager.checkLimitAvailable(
        categoryName,
        amount
      );
      return { success: true, isAvailable };
    } catch (error) {
      console.error("❌ Error checking limit:", error);
      return { success: false, error: error.message };
    }
  }

  async getCurrentSpending(categoryName) {
    try {
      if (!this.contracts.dailyLimitManager) {
        throw new Error("DailyLimitManager contract not initialized");
      }
      const spending = await this.contracts.dailyLimitManager.getCurrentDaySpending(categoryName);
      return { 
        success: true, 
        amount: spending.toString ? spending.toString() : String(spending)
      };
    } catch (error) {
      console.error("❌ Error getting current spending:", error);
      return { success: false, error: error.message };
    }
  }

  async getCategoryInfo(categoryName) {
    try {
      const category = await this.contracts.dailyLimitManager.getCategoryInfo(categoryName);
      return {
        success: true,
        data: {
          categoryName: category.categoryName,
          dailyLimit: category.dailyLimit.toString(),
          currentSpending: category.currentDaySpending.toString(),
          lastResetTimestamp: category.lastResetTimestamp.toString(),
          isActive: category.isActive,
        },
      };
    } catch (error) {
      console.error("❌ Error getting category info:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * ============ PURCHASE AGREEMENT MANAGER OPERATIONS ============
   */

  async createAgreement(agreementData) {
    try {
      const tx = await this.contracts.purchaseAgreementManager.connect(this.signer).createAgreementDraft(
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

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Agreement Created: ${agreementData.agreementId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error creating agreement:", error);
      return { success: false, error: error.message };
    }
  }

  async vendorApproveAgreement(agreementId) {
    try {
      const tx = await this.contracts.purchaseAgreementManager
        .connect(this.signer)
        .vendorApproveAgreement(agreementId);

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Agreement Approved by Vendor: ${agreementId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error approving agreement:", error);
      return { success: false, error: error.message };
    }
  }

  async vendorRejectAgreement(agreementId, rejectionReason) {
    try {
      const tx = await this.contracts.purchaseAgreementManager
        .connect(this.signer)
        .vendorRejectAgreement(agreementId, rejectionReason);

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Agreement Rejected by Vendor: ${agreementId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error rejecting agreement:", error);
      return { success: false, error: error.message };
    }
  }

  async cfoApproveAgreement(agreementId) {
    try {
      const tx = await this.contracts.purchaseAgreementManager
        .connect(this.signer)
        .cfoApproveAgreement(agreementId);

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Agreement Approved by CFO: ${agreementId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error CFO approving agreement:", error);
      return { success: false, error: error.message };
    }
  }

  async cfoRejectAgreement(agreementId, rejectionReason) {
    try {
      const tx = await this.contracts.purchaseAgreementManager
        .connect(this.signer)
        .cfoRejectAgreement(agreementId, rejectionReason);

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Agreement Rejected by CFO: ${agreementId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error CFO rejecting agreement:", error);
      return { success: false, error: error.message };
    }
  }

  async getAgreementDetails(agreementId) {
    try {
      const details = await this.contracts.purchaseAgreementManager.getAgreementDetails(agreementId);
      return {
        success: true,
        data: {
          agreementId: details.agreementId,
          vendorAddress: details.vendorAddress,
          vendorName: details.vendorName,
          category: details.category,
          itemName: details.itemName,
          specifications: details.specifications,
          pricePerUnit: details.pricePerUnit.toString(),
          totalQuantity: details.totalQuantity.toString(),
          remainingQuantity: details.remainingQuantity.toString(),
          startDate: new Date(details.startDate.toNumber() * 1000),
          endDate: new Date(details.endDate.toNumber() * 1000),
          paymentTerms: details.paymentTerms,
          isActive: details.isActive,
          vendorApproved: details.vendorApproved,
          cfoApproved: details.cfoApproved,
        },
      };
    } catch (error) {
      console.error("❌ Error fetching agreement details:", error);
      return { success: false, error: error.message };
    }
  }

  async checkAgreementValidity(agreementId) {
    try {
      const isValid = await this.contracts.purchaseAgreementManager.checkAgreementValidity(agreementId);
      return { success: true, isValid };
    } catch (error) {
      console.error("❌ Error checking agreement validity:", error);
      return { success: false, error: error.message };
    }
  }

  async getAgreementStatus(agreementId) {
    try {
      const status = await this.contracts.purchaseAgreementManager.getAgreementStatus(agreementId);
      const statusMap = ["DRAFT", "VENDOR_APPROVED", "CFO_APPROVED", "ACTIVE", "REJECTED", "NEGOTIATING"];
      return { success: true, status: statusMap[status] };
    } catch (error) {
      console.error("❌ Error getting agreement status:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * ============ INVOICE VERIFICATION OPERATIONS ============
   */

  async submitInvoice(invoiceData) {
    try {
      const tx = await this.contracts.invoiceVerification
        .connect(this.signer)
        .submitInvoice(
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

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Invoice Submitted: ${invoiceData.invoiceId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error submitting invoice:", error);
      return { success: false, error: error.message };
    }
  }

  async validateInvoice(invoiceId) {
    try {
      const result = await this.contracts.invoiceVerification.validateInvoice(invoiceId);
      return {
        success: true,
        isValid: result[0],
        errors: result[1],
      };
    } catch (error) {
      console.error("❌ Error validating invoice:", error);
      return { success: false, error: error.message };
    }
  }

  async validateInvoiceOnChain(invoiceId) {
    try {
      const result = await this.contracts.invoiceVerification.validateInvoice(invoiceId);
      return {
        success: true,
        isValid: result[0],
        errors: result[1],
      };
    } catch (error) {
      console.error("❌ Error validating invoice on-chain:", error);
      return { success: false, error: error.message };
    }
  }

  async cfoApproveInvoice(invoiceId, approvalReason) {
    try {
      const tx = await this.contracts.invoiceVerification
        .connect(this.signer)
        .cfoApproveInvoice(invoiceId, approvalReason);

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Invoice Approved by CFO: ${invoiceId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error approving invoice:", error);
      return { success: false, error: error.message };
    }
  }

  async cfoRejectInvoice(invoiceId, rejectionReason) {
    try {
      const tx = await this.contracts.invoiceVerification
        .connect(this.signer)
        .cfoRejectInvoice(invoiceId, rejectionReason);

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Invoice Rejected: ${invoiceId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error rejecting invoice:", error);
      return { success: false, error: error.message };
    }
  }

  async getInvoiceStatus(invoiceId) {
    try {
      const invoice = await this.contracts.invoiceVerification.getInvoiceStatus(invoiceId);
      return {
        success: true,
        data: {
          invoiceId: invoice.invoiceId,
          agreementId: invoice.agreementId,
          status: invoice.status,
          totalAmount: invoice.totalAmount.toString(),
          requiresCFOApproval: invoice.requiresCFOApproval,
          isFraudulent: invoice.isFraudulent,
          fraudType: invoice.fraudType,
          submittedAt: new Date(invoice.submittedAt.toNumber() * 1000),
        },
      };
    } catch (error) {
      console.error("❌ Error fetching invoice status:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * ============ FRAUD DETECTION OPERATIONS ============
   */

  async getFraudAlerts() {
    try {
      const alerts = await this.contracts.fraudDetection.getFraudAlerts();
      return {
        success: true,
        data: alerts.map((alert) => ({
          alertId: alert.alertId.toString(),
          invoiceId: alert.invoiceId,
          fraudType: alert.fraudType,
          timestamp: new Date(alert.timestamp.toNumber() * 1000),
          investigated: alert.investigated,
          expectedValue: alert.expectedValue.toString(),
          submittedValue: alert.submittedValue.toString(),
        })),
      };
    } catch (error) {
      console.error("❌ Error fetching fraud alerts:", error);
      return { success: false, error: error.message };
    }
  }

  async getUserFraudHistory(userAddress) {
    try {
      const history = await this.contracts.fraudDetection.getUserFraudHistory(userAddress);
      return {
        success: true,
        data: history.map((alert) => ({
          alertId: alert.alertId.toString(),
          invoiceId: alert.invoiceId,
          fraudType: alert.fraudType,
          timestamp: new Date(alert.timestamp.toNumber() * 1000),
        })),
      };
    } catch (error) {
      console.error("❌ Error fetching fraud history:", error);
      return { success: false, error: error.message };
    }
  }

  async markFraudAlertAsInvestigated(alertId, investigationNotes) {
    try {
      const tx = await this.contracts.fraudDetection
        .connect(this.signer)
        .markAsInvestigated(alertId, investigationNotes);

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ Fraud Alert Investigated: ${alertId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error investigating fraud alert:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * ============ ZK VERIFIER OPERATIONS ============
   */

  async verifyZKProof(invoiceId, proof, publicInputs) {
    try {
      const tx = await this.contracts.zkVerifier
        .connect(this.signer)
        .verifyInvoiceProof(invoiceId, proof, publicInputs);

      const receipt = await this._waitForTransaction(tx);
      console.log(`✅ ZK Proof Verified: ${invoiceId}`);
      return { success: true, txHash: receipt.transactionHash, receipt };
    } catch (error) {
      console.error("❌ Error verifying ZK proof:", error);
      return { success: false, error: error.message };
    }
  }

  async isZKProofVerified(invoiceId) {
    try {
      const isVerified = await this.contracts.zkVerifier.isInvoiceVerified(invoiceId);
      return { success: true, isVerified };
    } catch (error) {
      console.error("❌ Error checking ZK proof verification:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * ============ EVENT LISTENER OPERATIONS ============
   */

  listenToAgreementCreated(callback) {
    const eventName = "AgreementCreated";
    if (this.listeners.has(eventName)) {
      this.contracts.purchaseAgreementManager.removeAllListeners(eventName);
    }

    this.contracts.purchaseAgreementManager.on("AgreementCreated", (agreementId, createdBy, event) => {
      callback({ agreementId, createdBy, transactionHash: event.transactionHash });
    });

    this.listeners.set(eventName, true);
    console.log("✅ Listening to AgreementCreated events");
  }

  listenToInvoiceSubmitted(callback) {
    const eventName = "InvoiceSubmitted";
    if (this.listeners.has(eventName)) {
      this.contracts.invoiceVerification.removeAllListeners(eventName);
    }

    this.contracts.invoiceVerification.on("InvoiceSubmitted", (invoiceId, agreementId, event) => {
      callback({ invoiceId, agreementId, transactionHash: event.transactionHash });
    });

    this.listeners.set(eventName, true);
    console.log("✅ Listening to InvoiceSubmitted events");
  }

  listenToFraudDetected(callback) {
    const eventName = "FraudDetected";
    if (this.listeners.has(eventName)) {
      this.contracts.fraudDetection.removeAllListeners(eventName);
    }

    this.contracts.fraudDetection.on(
      "FraudDetected",
      (alertId, invoiceId, submittedBy, fraudType, event) => {
        callback({
          alertId: alertId.toString(),
          invoiceId,
          submittedBy,
          fraudType,
          transactionHash: event.transactionHash,
        });
      }
    );

    this.listeners.set(eventName, true);
    console.log("✅ Listening to FraudDetected events");
  }

  removeAllListeners() {
    this.contracts.purchaseAgreementManager?.removeAllListeners();
    this.contracts.invoiceVerification?.removeAllListeners();
    this.contracts.fraudDetection?.removeAllListeners();
    this.contracts.zkVerifier?.removeAllListeners();
    this.listeners.clear();
    console.log("✅ All event listeners removed");
  }

  /**
   * ============ HELPER METHODS ============
   */

  async _waitForTransaction(tx, confirmations = 1) {
    try {
      const receipt = await tx.wait(confirmations);
      if (receipt.status === 0) {
        throw new Error("Transaction failed");
      }
      return receipt;
    } catch (error) {
      console.error("❌ Transaction failed:", error);
      throw error;
    }
  }

  isConnected() {
    return !!this.signer && !!this.contracts.dailyLimitManager;
  }

  updateSigner(newSigner) {
    this.signer = newSigner;
    console.log("✅ Signer updated");
  }

  updateContracts(newContracts) {
    this.contracts = newContracts;
    console.log("✅ Contracts updated");
  }

  // 🎭 ========== RECEIPT IMAGE NFT MINTING (SimpleReceiptImages) ==========

  /**
   * Mint a receipt image as an ERC721 NFT
   * @param {string} imageCID - IPFS CID of the receipt image
   * @returns {Promise} - Transaction result with tokenId
   */
  async storeReceiptImage(imageCID) {
    try {
      if (!this.contracts.simpleReceiptImages) {
        return {
          success: false,
          error: "SimpleReceiptImages contract not initialized"
        };
      }

      console.log(`🎭 Minting NFT for receipt image: ${imageCID}`);

      const tx = await this.contracts.simpleReceiptImages.storeReceiptImage(imageCID);
      console.log(`📝 NFT Transaction submitted: ${tx.hash}`);

      const receipt = await this._waitForTransaction(tx);
      
      // Extract tokenId from event (ImageStored event)
      let tokenId = null;
      if (receipt.events) {
        const imageStoredEvent = receipt.events.find(e => e.event === 'ImageStored');
        if (imageStoredEvent) {
          tokenId = imageStoredEvent.args.tokenId.toString();
        }
      }

      console.log(`✅ NFT Minted Successfully! Token ID: ${tokenId}`);

      return {
        success: true,
        data: {
          tokenId: tokenId,
          imageCID: imageCID,
          txHash: tx.hash,
          blockNumber: receipt.blockNumber
        },
        txHash: tx.hash,
        receipt: receipt
      };
    } catch (error) {
      console.error("❌ NFT Minting Error:", error);
      return {
        success: false,
        error: error.message || "Failed to mint receipt NFT"
      };
    }
  }

  /**
   * Get the IPFS CID of a minted receipt NFT
   * @param {number} tokenId - The NFT token ID
   * @returns {Promise<string>} - IPFS CID
   */
  async getReceiptImageCID(tokenId) {
    try {
      if (!this.contracts.simpleReceiptImages) {
        throw new Error("SimpleReceiptImages contract not initialized");
      }

      const cid = await this.contracts.simpleReceiptImages.getImageCID(tokenId);
      console.log(`📸 Retrieved CID for token ${tokenId}: ${cid}`);
      return {
        success: true,
        data: cid,
        cid: cid
      };
    } catch (error) {
      console.error("❌ Error retrieving image CID:", error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get the token URI metadata for a minted receipt NFT
   * @param {number} tokenId - The NFT token ID
   * @returns {Promise} - Token URI and decoded metadata
   */
  async getReceiptNFTMetadata(tokenId) {
    try {
      if (!this.contracts.simpleReceiptImages) {
        throw new Error("SimpleReceiptImages contract not initialized");
      }

      const tokenURI = await this.contracts.simpleReceiptImages.tokenURI(tokenId);
      
      // If it's base64 encoded JSON, decode it
      let metadata = { tokenURI };
      if (tokenURI.startsWith('data:application/json;base64,')) {
        const base64String = tokenURI.split(',')[1];
        const decodedString = atob(base64String);
        metadata = JSON.parse(decodedString);
        metadata.tokenURI = tokenURI;
      }

      console.log(`📄 Retrieved metadata for token ${tokenId}:`, metadata);
      return {
        success: true,
        data: metadata,
        metadata: metadata
      };
    } catch (error) {
      console.error("❌ Error retrieving metadata:", error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get the owner of a receipt NFT
   * @param {number} tokenId - The NFT token ID
   * @returns {Promise<string>} - Owner address
   */
  async getReceiptNFTOwner(tokenId) {
    try {
      if (!this.contracts.simpleReceiptImages) {
        throw new Error("SimpleReceiptImages contract not initialized");
      }

      const owner = await this.contracts.simpleReceiptImages.ownerOf(tokenId);
      console.log(`👤 Owner of token ${tokenId}: ${owner}`);
      return {
        success: true,
        data: owner,
        owner: owner
      };
    } catch (error) {
      console.error("❌ Error retrieving owner:", error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get the NFT balance of an address
   * @param {string} address - The wallet address
   * @returns {Promise<number>} - Number of NFTs owned
   */
  async getReceiptNFTBalance(address) {
    try {
      if (!this.contracts.simpleReceiptImages) {
        throw new Error("SimpleReceiptImages contract not initialized");
      }

      const balance = await this.contracts.simpleReceiptImages.balanceOf(address);
      console.log(`📊 NFT Balance for ${address}: ${balance.toString()}`);
      return {
        success: true,
        data: balance.toNumber(),
        balance: balance.toNumber()
      };
    } catch (error) {
      console.error("❌ Error retrieving balance:", error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default ContractService;
