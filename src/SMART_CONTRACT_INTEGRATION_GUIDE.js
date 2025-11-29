// SMART CONTRACT INTEGRATION GUIDE
// How to integrate smart contracts into your frontend pages

// ============================================================================
// INTEGRATION PATTERN 1: AgreementCreate.jsx - Create Agreement on Blockchain
// ============================================================================

/*
import { useState } from "react";
import useBlockchainIntegration from "../hooks/useBlockchainIntegration";
import { createAgreementPayload, parseContractError } from "../utils/contractHelpers";
import { apiService } from "../services/api";

export default function AgreementCreate() {
  const { 
    createAgreement, 
    isLoading, 
    error, 
    txHash, 
    txConfirmed 
  } = useBlockchainIntegration();
  
  const [formData, setFormData] = useState({
    vendorId: "",
    categoryId: "",
    title: "",
    startDate: "",
    endDate: "",
    paymentTerms: "",
    items: [],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Step 1: Create in database first
      const dbResponse = await apiService.createAgreement({
        vendorId: formData.vendorId,
        categoryId: formData.categoryId,
        title: formData.title,
        startDate: formData.startDate,
        endDate: formData.endDate,
        paymentTerms: formData.paymentTerms,
        items: formData.items,
        createdBy: "user-id", // Get from context
      });

      if (!dbResponse.success) throw new Error(dbResponse.error);

      const agreementId = dbResponse.data.id;
      
      // Step 2: Create on blockchain with agreement ID
      const blockchainPayload = createAgreementPayload({
        agreementId,
        vendorAddress: formData.vendorAddress,
        vendorName: formData.vendorName,
        category: formData.categoryId,
        itemName: formData.items[0]?.itemName,
        specifications: formData.items[0]?.specifications,
        pricePerUnit: formData.items[0]?.unitPrice,
        totalQuantity: formData.items[0]?.quantity,
        startDate: formData.startDate,
        endDate: formData.endDate,
        paymentTerms: formData.paymentTerms,
        contractDocumentHash: "IPFS_HASH", // Get from IPFS upload
      });

      const txResult = await createAgreement(blockchainPayload);

      if (txResult) {
        // Update database with blockchain confirmation
        await fetch("http://localhost:4000/api/contracts/sync-agreement", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            agreementId,
            txHash: txResult.txHash,
            blockNumber: txResult.receipt.blockNumber,
          }),
        });

        alert(`✅ Agreement created! TX: ${txResult.txHash}`);
      }
    } catch (err) {
      alert(`❌ Error: ${parseContractError(err)}`);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        {/* Form fields here */}
        <button disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Agreement"}
        </button>
      </form>

      {error && <div style={{ color: "red" }}>{error}</div>}
      {txHash && (
        <div style={{ color: "green" }}>
          ✅ Transaction: <a href={`https://lisk-sepolia.blockscout.com/tx/${txHash}`} target="_blank">{txHash}</a>
        </div>
      )}
    </div>
  );
}
*/

// ============================================================================
// INTEGRATION PATTERN 2: ReceiptDetail.jsx - Submit Invoice on Blockchain
// ============================================================================

/*
import { useState, useEffect } from "react";
import useBlockchainIntegration from "../hooks/useBlockchainIntegration";
import { createInvoicePayload } from "../utils/contractHelpers";

export default function ReceiptDetail({ receiptId }) {
  const { 
    submitInvoice, 
    isLoading, 
    error, 
    txHash,
    listenToInvoiceEvents 
  } = useBlockchainIntegration();
  
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    // Listen for invoice events
    listenToInvoiceEvents((event) => {
      console.log("📬 Invoice submitted event:", event);
      // Update UI to show confirmed status
    });
  }, [listenToInvoiceEvents]);

  const handleSubmitToBlockchain = async () => {
    try {
      const payload = createInvoicePayload({
        invoiceId: receipt.id,
        agreementId: receipt.agreement_id,
        invoiceNumber: receipt.invoice_number,
        invoiceDate: receipt.receipt_date,
        deliveryDate: new Date(),
        quantity: receipt.items[0]?.quantity || 1,
        pricePerUnit: receipt.items[0]?.unit_price || 0,
        invoiceScanHash: receipt.ipfs_record?.cid || "",
        deliveryNoteHash: "DELIVERY_HASH",
        photoHashes: [],
      });

      const result = await submitInvoice(payload);
      
      if (result) {
        alert(`✅ Invoice submitted to blockchain! TX: ${result.txHash}`);
      }
    } catch (err) {
      alert(`❌ Error: ${err.message}`);
    }
  };

  return (
    <div>
      {receipt && (
        <>
          <h2>Receipt {receipt.id}</h2>
          <p>Amount: {receipt.total_amount}</p>
          <button 
            onClick={handleSubmitToBlockchain}
            disabled={isLoading}
          >
            {isLoading ? "Submitting..." : "Submit to Blockchain"}
          </button>
        </>
      )}

      {error && <div style={{ color: "red" }}>❌ {error}</div>}
      {txHash && (
        <div style={{ color: "green" }}>
          ✅ View on Lisk: <a href={`https://lisk-sepolia.blockscout.com/tx/${txHash}`}>{txHash.slice(0, 10)}...</a>
        </div>
      )}
    </div>
  );
}
*/

// ============================================================================
// INTEGRATION PATTERN 3: CFOApprovals.jsx - Approve Invoice on Blockchain
// ============================================================================

/*
import { useState, useEffect } from "react";
import useBlockchainIntegration from "../hooks/useBlockchainIntegration";
import { apiService } from "../services/api";

export default function CFOApprovals() {
  const { 
    approveInvoice, 
    cfoApproveAgreement,
    isLoading, 
    error, 
    txHash,
    listenToFraudEvents 
  } = useBlockchainIntegration();
  
  const [pendingInvoices, setPendingInvoices] = useState([]);

  useEffect(() => {
    // Listen for fraud alerts
    listenToFraudEvents((event) => {
      console.log("🚨 Fraud detected!", event);
      alert(`⚠️ Fraud Alert: ${event.fraudType} on invoice ${event.invoiceId}`);
    });

    loadPendingInvoices();
  }, [listenToFraudEvents]);

  const loadPendingInvoices = async () => {
    const data = await apiService.getCFOApprovals();
    setPendingInvoices(data.invoices || []);
  };

  const handleApproveInvoice = async (invoiceId) => {
    try {
      const result = await approveInvoice(invoiceId, "Approved by CFO");
      
      if (result) {
        // Reload list
        await loadPendingInvoices();
        alert(`✅ Invoice approved! TX: ${result.txHash}`);
      }
    } catch (err) {
      alert(`❌ Error: ${err.message}`);
    }
  };

  const handleApproveAgreement = async (agreementId) => {
    try {
      const result = await cfoApproveAgreement(agreementId);
      
      if (result) {
        await loadPendingInvoices();
        alert(`✅ Agreement approved! TX: ${result.txHash}`);
      }
    } catch (err) {
      alert(`❌ Error: ${err.message}`);
    }
  };

  return (
    <div>
      <h2>CFO Approvals Dashboard</h2>

      <section>
        <h3>Pending Invoices</h3>
        {pendingInvoices.map((invoice) => (
          <div key={invoice.id} style={{ border: "1px solid #ccc", padding: "10px", margin: "10px 0" }}>
            <p>Invoice: {invoice.id}</p>
            <p>Amount: {invoice.total_amount}</p>
            <button 
              onClick={() => handleApproveInvoice(invoice.id)}
              disabled={isLoading}
            >
              Approve on Blockchain
            </button>
          </div>
        ))}
      </section>

      {error && <div style={{ color: "red" }}>❌ {error}</div>}
      {txHash && (
        <div style={{ color: "green" }}>
          ✅ Transaction confirmed!
        </div>
      )}
    </div>
  );
}
*/

// ============================================================================
// INTEGRATION PATTERN 4: Using ContractService Directly
// ============================================================================

/*
import { useWeb3 } from "../context/Web3Context";
import { useEffect, useState } from "react";
import ContractService from "../services/contractService";

export default function DirectContractUsage() {
  const { contracts, signer } = useWeb3();
  const [service, setService] = useState(null);
  const [categoryInfo, setCategoryInfo] = useState(null);

  useEffect(() => {
    if (contracts && signer) {
      const contractService = new ContractService(contracts, signer);
      setService(contractService);
    }
  }, [contracts, signer]);

  const handleGetCategoryLimit = async () => {
    const result = await service.getCategoryInfo("Electronics");
    if (result.success) {
      setCategoryInfo(result.data);
      console.log("Category Info:", result.data);
    } else {
      console.error(result.error);
    }
  };

  return (
    <div>
      <button onClick={handleGetCategoryLimit}>
        Get Electronics Category Limit
      </button>

      {categoryInfo && (
        <div>
          <p>Category: {categoryInfo.categoryName}</p>
          <p>Daily Limit: {categoryInfo.dailyLimit}</p>
          <p>Current Spending: {categoryInfo.currentSpending}</p>
        </div>
      )}
    </div>
  );
}
*/

// ============================================================================
// QUICK START CHECKLIST
// ============================================================================

const INTEGRATION_CHECKLIST = `
✅ STEP 1: Import necessary hooks and utilities
   - import useBlockchainIntegration from "../hooks/useBlockchainIntegration";
   - import { createAgreementPayload } from "../utils/contractHelpers";

✅ STEP 2: Initialize the hook in your component
   - const { submitInvoice, isLoading, error, txHash } = useBlockchainIntegration();

✅ STEP 3: Create payload with correct data structure
   - Use createAgreementPayload() or createInvoicePayload() helpers
   - Ensure all required fields are present

✅ STEP 4: Call contract method
   - await submitInvoice(payload);

✅ STEP 5: Handle response
   - Check if result is successful
   - Sync to backend database
   - Display transaction hash to user

✅ STEP 6: Set up event listeners (optional)
   - listenToInvoiceEvents((event) => { ... });
   - Listen for real-time updates from blockchain

✅ STEP 7: Error handling
   - Use parseContractError() for user-friendly messages
   - Display error state in UI

KEY FILES TO UPDATE:
  □ src/pages/AgreementCreate.jsx
  □ src/pages/AgreementReview.jsx (for vendor approval)
  □ src/pages/CFOApprovals.jsx
  □ src/pages/ReceiptDetail.jsx
  □ src/pages/UploadReceipt.jsx
  □ src/pages/ZKGenerator.jsx (for ZK proof generation)

ENVIRONMENT VARIABLES NEEDED (.env):
  □ VITE_LISK_RPC_URL=https://rpc.sepolia-api.lisk.com
  □ VITE_DAILY_LIMIT_MANAGER_ADDRESS=0x...
  □ VITE_PURCHASE_AGREEMENT_MANAGER_ADDRESS=0x...
  □ VITE_FRAUD_DETECTION_ADDRESS=0x...
  □ VITE_ZK_VERIFIER_ADDRESS=0x...
  □ VITE_INVOICE_VERIFICATION_ADDRESS=0x...

TESTING:
  1. Connect wallet on test page
  2. Create agreement → check blockchain on blockscout
  3. Submit invoice → verify gas usage
  4. Approve from CFO → watch for events
  5. Monitor fraud alerts in real-time
`;

export const IntegrationGuide = () => (
  <pre style={{ whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
    {INTEGRATION_CHECKLIST}
  </pre>
);

export default IntegrationGuide;
