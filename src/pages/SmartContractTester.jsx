// src/pages/SmartContractTester.jsx
// Comprehensive testing interface for all 6 integrated smart contracts
import React, { useState, useCallback } from "react";
import { useWeb3 } from "../context/Web3Context";
import { useBlockchainIntegration } from "../hooks/useBlockchainIntegration";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import "../styles/SmartContractTester.css";

const SmartContractTester = () => {
  const { account, isConnecting } = useWeb3();
  const {
    setDailyLimit,
    checkCategoryLimit,
    getCurrentSpending,
    getCategoryInfo,
    createAgreement,
    approveAgreement,
    rejectAgreement,
    getAgreementDetails,
    getAgreementStatus,
    getFraudAlerts,
    getUserFraudHistory,
    markFraudInvestigated,
    submitInvoice,
    validateInvoice,
    getInvoiceStatus,
    storeReceiptImage,
    getReceiptImageCID,
    getReceiptNFTMetadata,
    getReceiptNFTBalance,
  } = useBlockchainIntegration();

  const [activeTab, setActiveTab] = useState("daily-limit");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // ============ DAILY LIMIT MANAGER ============
  const [dailyLimitInputs, setDailyLimitInputs] = useState({
    categoryName: "Electronics",
    limitAmount: "1000",
  });

  const handleSetDailyLimit = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await setDailyLimit(
        dailyLimitInputs.categoryName,
        dailyLimitInputs.limitAmount
      );
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckCategoryLimit = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await checkCategoryLimit(
        dailyLimitInputs.categoryName,
        dailyLimitInputs.limitAmount
      );
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGetCurrentSpending = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getCurrentSpending(dailyLimitInputs.categoryName);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGetCategoryInfo = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getCategoryInfo(dailyLimitInputs.categoryName);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ============ PURCHASE AGREEMENT MANAGER ============
  const [agreementInputs, setAgreementInputs] = useState({
    agreementId: "AGR-001",
    vendorAddress: "",
    vendorName: "Vendor ABC",
    category: "Electronics",
    itemName: "Laptops",
    specifications: "Dell XPS 13",
    pricePerUnit: "1000",
    quantity: "5",
    startDate: Math.floor(Date.now() / 1000),
    endDate: Math.floor(Date.now() / 1000) + 86400 * 30, // 30 days
    paymentTerms: "Net 30",
    docHash: "QmXxxx123",
  });

  const handleCreateAgreement = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await createAgreement(
        agreementInputs.agreementId,
        agreementInputs.vendorAddress || account,
        agreementInputs.vendorName,
        agreementInputs.category,
        agreementInputs.itemName,
        agreementInputs.specifications,
        agreementInputs.pricePerUnit,
        agreementInputs.quantity,
        agreementInputs.startDate,
        agreementInputs.endDate,
        agreementInputs.paymentTerms,
        agreementInputs.docHash
      );
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAgreement = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await approveAgreement(agreementInputs.agreementId);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGetAgreementDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAgreementDetails(agreementInputs.agreementId);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGetAgreementStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAgreementStatus(agreementInputs.agreementId);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ============ FRAUD DETECTION ============
  const [fraudInputs, setFraudInputs] = useState({
    userAddress: "",
  });

  const handleGetFraudAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getFraudAlerts();
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGetUserFraudHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getUserFraudHistory(fraudInputs.userAddress || account);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ============ INVOICE VERIFICATION ============
  const [invoiceInputs, setInvoiceInputs] = useState({
    invoiceId: "INV-001",
    agreementId: "AGR-001",
    invoiceNumber: "INV-2025-001",
    invoiceDate: Math.floor(Date.now() / 1000),
    deliveryDate: Math.floor(Date.now() / 1000) + 86400,
    quantity: "5",
    pricePerUnit: "1000",
    milestone: "1",
    scanHash: "QmXxxx123",
    deliveryHash: "QmXxxx456",
  });

  const handleSubmitInvoice = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await submitInvoice(
        invoiceInputs.invoiceId,
        invoiceInputs.agreementId,
        invoiceInputs.invoiceNumber,
        invoiceInputs.invoiceDate,
        invoiceInputs.deliveryDate,
        invoiceInputs.quantity,
        invoiceInputs.pricePerUnit,
        invoiceInputs.milestone,
        invoiceInputs.scanHash,
        invoiceInputs.deliveryHash
      );
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateInvoice = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await validateInvoice(invoiceInputs.invoiceId);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGetInvoiceStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getInvoiceStatus(invoiceInputs.invoiceId);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ============ NFT - SIMPLE RECEIPT IMAGES ============
  const [nftInputs, setNftInputs] = useState({
    imageCID: "QmXxxx123456789",
    tokenId: "1",
    userAddress: "",
  });

  const handleStoreReceiptImage = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await storeReceiptImage(nftInputs.imageCID);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGetImageCID = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getReceiptImageCID(nftInputs.tokenId);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGetNFTMetadata = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getReceiptNFTMetadata(nftInputs.tokenId);
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGetNFTBalance = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getReceiptNFTBalance(
        nftInputs.userAddress || account
      );
      setResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!account) {
    return (
      <div className="tester-container">
        <Card className="alert alert-warning">
          <h3>⚠️ Wallet Not Connected</h3>
          <p>Please connect your wallet to test smart contracts.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="tester-container">
      <div className="tester-header">
        <h1>🧪 Smart Contract Testing Suite</h1>
        <p>Test all 6 integrated smart contracts</p>
        <p className="wallet-info">
          Connected: <code>{account?.slice(0, 6)}...{account?.slice(-4)}</code>
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="tabs-nav">
        <button
          className={`tab-btn ${activeTab === "daily-limit" ? "active" : ""}`}
          onClick={() => setActiveTab("daily-limit")}
        >
          💰 Daily Limits
        </button>
        <button
          className={`tab-btn ${activeTab === "agreement" ? "active" : ""}`}
          onClick={() => setActiveTab("agreement")}
        >
          📋 Agreements
        </button>
        <button
          className={`tab-btn ${activeTab === "fraud" ? "active" : ""}`}
          onClick={() => setActiveTab("fraud")}
        >
          🚨 Fraud Detection
        </button>
        <button
          className={`tab-btn ${activeTab === "invoice" ? "active" : ""}`}
          onClick={() => setActiveTab("invoice")}
        >
          🧾 Invoices
        </button>
        <button
          className={`tab-btn ${activeTab === "nft" ? "active" : ""}`}
          onClick={() => setActiveTab("nft")}
        >
          🎭 NFT Receipts
        </button>
      </div>

      <div className="tabs-content">
        {/* Daily Limit Manager */}
        {activeTab === "daily-limit" && (
          <Card className="test-card">
            <h2>💰 Daily Limit Manager</h2>
            <div className="form-section">
              <div className="form-group">
                <label>Category Name</label>
                <Input
                  value={dailyLimitInputs.categoryName}
                  onChange={(e) =>
                    setDailyLimitInputs({
                      ...dailyLimitInputs,
                      categoryName: e.target.value,
                    })
                  }
                  placeholder="e.g., Electronics, Office Supplies"
                />
              </div>
              <div className="form-group">
                <label>Limit Amount (wei)</label>
                <Input
                  value={dailyLimitInputs.limitAmount}
                  onChange={(e) =>
                    setDailyLimitInputs({
                      ...dailyLimitInputs,
                      limitAmount: e.target.value,
                    })
                  }
                  placeholder="e.g., 1000"
                />
              </div>
            </div>

            <div className="button-group">
              <Button onClick={handleSetDailyLimit} loading={loading}>
                Set Daily Limit
              </Button>
              <Button onClick={handleCheckCategoryLimit} loading={loading}>
                Check Limit Available
              </Button>
              <Button onClick={handleGetCurrentSpending} loading={loading}>
                Get Current Spending
              </Button>
              <Button onClick={handleGetCategoryInfo} loading={loading}>
                Get Category Info
              </Button>
            </div>
          </Card>
        )}

        {/* Purchase Agreement Manager */}
        {activeTab === "agreement" && (
          <Card className="test-card">
            <h2>📋 Purchase Agreement Manager</h2>
            <div className="form-section">
              <div className="form-row">
                <div className="form-group">
                  <label>Agreement ID</label>
                  <Input
                    value={agreementInputs.agreementId}
                    onChange={(e) =>
                      setAgreementInputs({
                        ...agreementInputs,
                        agreementId: e.target.value,
                      })
                    }
                    placeholder="e.g., AGR-001"
                  />
                </div>
                <div className="form-group">
                  <label>Vendor Name</label>
                  <Input
                    value={agreementInputs.vendorName}
                    onChange={(e) =>
                      setAgreementInputs({
                        ...agreementInputs,
                        vendorName: e.target.value,
                      })
                    }
                    placeholder="e.g., Vendor ABC"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Item Name</label>
                  <Input
                    value={agreementInputs.itemName}
                    onChange={(e) =>
                      setAgreementInputs({
                        ...agreementInputs,
                        itemName: e.target.value,
                      })
                    }
                    placeholder="e.g., Laptops"
                  />
                </div>
                <div className="form-group">
                  <label>Price Per Unit (wei)</label>
                  <Input
                    value={agreementInputs.pricePerUnit}
                    onChange={(e) =>
                      setAgreementInputs({
                        ...agreementInputs,
                        pricePerUnit: e.target.value,
                      })
                    }
                    placeholder="e.g., 1000"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Quantity</label>
                  <Input
                    value={agreementInputs.quantity}
                    onChange={(e) =>
                      setAgreementInputs({
                        ...agreementInputs,
                        quantity: e.target.value,
                      })
                    }
                    placeholder="e.g., 5"
                  />
                </div>
                <div className="form-group">
                  <label>Payment Terms</label>
                  <Input
                    value={agreementInputs.paymentTerms}
                    onChange={(e) =>
                      setAgreementInputs({
                        ...agreementInputs,
                        paymentTerms: e.target.value,
                      })
                    }
                    placeholder="e.g., Net 30"
                  />
                </div>
              </div>
            </div>

            <div className="button-group">
              <Button onClick={handleCreateAgreement} loading={loading}>
                Create Agreement
              </Button>
              <Button onClick={handleApproveAgreement} loading={loading}>
                Approve Agreement
              </Button>
              <Button onClick={handleGetAgreementDetails} loading={loading}>
                Get Details
              </Button>
              <Button onClick={handleGetAgreementStatus} loading={loading}>
                Get Status
              </Button>
            </div>
          </Card>
        )}

        {/* Fraud Detection */}
        {activeTab === "fraud" && (
          <Card className="test-card">
            <h2>🚨 Fraud Detection</h2>
            <div className="form-section">
              <div className="form-group">
                <label>User Address (optional)</label>
                <Input
                  value={fraudInputs.userAddress}
                  onChange={(e) =>
                    setFraudInputs({
                      ...fraudInputs,
                      userAddress: e.target.value,
                    })
                  }
                  placeholder="0x..."
                />
                <small>
                  Leave empty to use connected wallet: {account?.slice(0, 10)}
                </small>
              </div>
            </div>

            <div className="button-group">
              <Button onClick={handleGetFraudAlerts} loading={loading}>
                Get All Fraud Alerts
              </Button>
              <Button onClick={handleGetUserFraudHistory} loading={loading}>
                Get User Fraud History
              </Button>
            </div>
          </Card>
        )}

        {/* Invoice Verification */}
        {activeTab === "invoice" && (
          <Card className="test-card">
            <h2>🧾 Invoice Verification</h2>
            <div className="form-section">
              <div className="form-row">
                <div className="form-group">
                  <label>Invoice ID</label>
                  <Input
                    value={invoiceInputs.invoiceId}
                    onChange={(e) =>
                      setInvoiceInputs({
                        ...invoiceInputs,
                        invoiceId: e.target.value,
                      })
                    }
                    placeholder="e.g., INV-001"
                  />
                </div>
                <div className="form-group">
                  <label>Agreement ID</label>
                  <Input
                    value={invoiceInputs.agreementId}
                    onChange={(e) =>
                      setInvoiceInputs({
                        ...invoiceInputs,
                        agreementId: e.target.value,
                      })
                    }
                    placeholder="e.g., AGR-001"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Invoice Number</label>
                  <Input
                    value={invoiceInputs.invoiceNumber}
                    onChange={(e) =>
                      setInvoiceInputs({
                        ...invoiceInputs,
                        invoiceNumber: e.target.value,
                      })
                    }
                    placeholder="e.g., INV-2025-001"
                  />
                </div>
                <div className="form-group">
                  <label>Quantity</label>
                  <Input
                    value={invoiceInputs.quantity}
                    onChange={(e) =>
                      setInvoiceInputs({
                        ...invoiceInputs,
                        quantity: e.target.value,
                      })
                    }
                    placeholder="e.g., 5"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price Per Unit (wei)</label>
                  <Input
                    value={invoiceInputs.pricePerUnit}
                    onChange={(e) =>
                      setInvoiceInputs({
                        ...invoiceInputs,
                        pricePerUnit: e.target.value,
                      })
                    }
                    placeholder="e.g., 1000"
                  />
                </div>
                <div className="form-group">
                  <label>Milestone</label>
                  <Input
                    value={invoiceInputs.milestone}
                    onChange={(e) =>
                      setInvoiceInputs({
                        ...invoiceInputs,
                        milestone: e.target.value,
                      })
                    }
                    placeholder="e.g., 1"
                  />
                </div>
              </div>
            </div>

            <div className="button-group">
              <Button onClick={handleSubmitInvoice} loading={loading}>
                Submit Invoice
              </Button>
              <Button onClick={handleValidateInvoice} loading={loading}>
                Validate Invoice
              </Button>
              <Button onClick={handleGetInvoiceStatus} loading={loading}>
                Get Status
              </Button>
            </div>
          </Card>
        )}

        {/* NFT - Simple Receipt Images */}
        {activeTab === "nft" && (
          <Card className="test-card">
            <h2>🎭 Simple Receipt Images (ERC721 NFT)</h2>
            <div className="form-section">
              <div className="form-group">
                <label>IPFS CID</label>
                <Input
                  value={nftInputs.imageCID}
                  onChange={(e) =>
                    setNftInputs({
                      ...nftInputs,
                      imageCID: e.target.value,
                    })
                  }
                  placeholder="e.g., QmXxxx123456789"
                />
                <small>CID of image stored on IPFS</small>
              </div>

              <div className="form-group">
                <label>Token ID</label>
                <Input
                  value={nftInputs.tokenId}
                  onChange={(e) =>
                    setNftInputs({
                      ...nftInputs,
                      tokenId: e.target.value,
                    })
                  }
                  placeholder="e.g., 1"
                />
                <small>NFT Token ID to query</small>
              </div>

              <div className="form-group">
                <label>User Address (optional)</label>
                <Input
                  value={nftInputs.userAddress}
                  onChange={(e) =>
                    setNftInputs({
                      ...nftInputs,
                      userAddress: e.target.value,
                    })
                  }
                  placeholder="0x..."
                />
                <small>
                  Leave empty to use connected wallet: {account?.slice(0, 10)}
                </small>
              </div>
            </div>

            <div className="button-group">
              <Button onClick={handleStoreReceiptImage} loading={loading}>
                Mint NFT (Store Image)
              </Button>
              <Button onClick={handleGetImageCID} loading={loading}>
                Get Image CID
              </Button>
              <Button onClick={handleGetNFTMetadata} loading={loading}>
                Get NFT Metadata
              </Button>
              <Button onClick={handleGetNFTBalance} loading={loading}>
                Get NFT Balance
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* Results Display */}
      <Card className="results-card">
        <h3>📊 Results</h3>
        {error && (
          <div className="result-error">
            <p>❌ Error: {error}</p>
          </div>
        )}
        {result && (
          <div className="result-success">
            <pre>{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
        {!error && !result && (
          <p className="result-empty">Results will appear here...</p>
        )}
      </Card>
    </div>
  );
};

export default SmartContractTester;
