# 🧪 Smart Contract Testing Suite Guide

## Overview
A comprehensive frontend testing interface for all 6 integrated smart contracts in your procurement system.

**Access the tester at: `/test/contracts`**

---

## 📋 Available Tests by Contract

### 1. 💰 Daily Limit Manager
**Contract:** `DailyLimitManager`  
**Purpose:** Manage spending limits by category

**Available Functions:**
- **Set Daily Limit** - Set a daily spending limit for a category
  - Input: Category Name, Limit Amount (wei)
  - Output: TX Hash, Receipt

- **Check Limit Available** - Verify if amount is within limit
  - Input: Category Name, Amount (wei)
  - Output: Boolean (is available)

- **Get Current Spending** - Check current day's spending
  - Input: Category Name
  - Output: Current spending amount (wei)

- **Get Category Info** - Retrieve full category details
  - Input: Category Name
  - Output: Category struct with limit, spending, reset time

**Example Test Flow:**
```
1. Set Daily Limit: "Electronics" → 1000 wei
2. Check Limit Available: "Electronics" → 500 wei (should be true)
3. Get Current Spending: "Electronics" (should be 0)
4. Get Category Info: "Electronics" (should show all details)
```

**Test Data:**
```json
{
  "categoryName": "Electronics",
  "limitAmount": "1000"
}
```

---

### 2. 📋 Purchase Agreement Manager
**Contract:** `PurchaseAgreementManager`  
**Purpose:** Create and manage purchase agreements with vendors

**Available Functions:**
- **Create Agreement** - Draft new purchase agreement
  - Inputs: Agreement ID, Vendor Address, Vendor Name, Category, Item Name, Specs, Price, Quantity, Dates, Terms, Doc Hash
  - Output: TX Hash, Agreement Created Event

- **Approve Agreement** - CFO approval of agreement
  - Input: Agreement ID
  - Output: TX Hash, Approval confirmed

- **Get Agreement Details** - Retrieve agreement info
  - Input: Agreement ID
  - Output: Full agreement struct with all fields

- **Get Agreement Status** - Check current status
  - Input: Agreement ID
  - Output: Status (DRAFT, APPROVED, ACTIVE, etc.)

**Example Test Flow:**
```
1. Create Agreement:
   - ID: "AGR-2025-001"
   - Vendor: "0x742d35Cc6634C0532925a3b844Bc9e7595f42bE"
   - Item: "Laptops"
   - Qty: 5
   - Price: 1000 wei each

2. Get Agreement Details: "AGR-2025-001"
   (verify all fields stored correctly)

3. Approve Agreement: "AGR-2025-001"
   (CFO approval)

4. Get Agreement Status: "AGR-2025-001"
   (should show APPROVED)
```

**Test Data:**
```json
{
  "agreementId": "AGR-2025-001",
  "vendorName": "Tech Supplies Inc",
  "category": "Electronics",
  "itemName": "Laptops",
  "specifications": "Dell XPS 13, 16GB RAM",
  "pricePerUnit": "1000",
  "quantity": "5",
  "paymentTerms": "Net 30"
}
```

---

### 3. 🚨 Fraud Detection
**Contract:** `FraudDetection`  
**Purpose:** Detect and track fraudulent invoices

**Available Functions:**
- **Get All Fraud Alerts** - Retrieve all fraud alerts in system
  - Output: Array of fraud alert objects
  - Fields: Alert ID, Invoice ID, Submitted By, Fraud Type, Expected Value, Submitted Value

- **Get User Fraud History** - Check user's fraud record
  - Input: User Address
  - Output: Array of user's fraud alerts

**Fraud Types Detected:**
- AMOUNT_MISMATCH: Invoice amount != agreed amount
- DUPLICATE_INVOICE: Same invoice submitted twice
- VENDOR_MISMATCH: Vendor address doesn't match agreement
- EXPIRED_CONTRACT: Invoice submitted after contract end date
- QUANTITY_MISMATCH: Quantity doesn't match agreement

**Example Test Flow:**
```
1. Get All Fraud Alerts
   (see all fraud detections in system)

2. Get User Fraud History: "0x742d..."
   (see user's personal fraud record)

3. Interpret fraud types and amounts
```

**Test Data:**
```json
{
  "userAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f42bE"
}
```

---

### 4. 🧾 Invoice Verification (Enhanced)
**Contract:** `EnhancedInvoiceVerification`  
**Purpose:** Comprehensive invoice validation and approval

**Available Functions:**
- **Submit Invoice** - Submit invoice for verification
  - Inputs: Invoice ID, Agreement ID, Invoice Number, Dates, Quantity, Price, Milestone, Hashes
  - Output: TX Hash, Invoice Created Event

- **Validate Invoice** - Run fraud detection checks
  - Input: Invoice ID
  - Output: Validation result (passed/failed), List of flags

- **Get Invoice Status** - Check invoice approval status
  - Input: Invoice ID
  - Output: Status (SUBMITTED, VALIDATED, APPROVED, REJECTED, PAID)

**Validation Checks:**
1. Amount matches agreement
2. Quantity matches agreement
3. Vendor address matches
4. Contract period valid
5. No duplicate invoices
6. All required fields present

**Example Test Flow:**
```
1. Submit Invoice:
   - ID: "INV-2025-001"
   - Agreement: "AGR-2025-001"
   - Amount: 5000 wei (5 × 1000)
   - Qty: 5

2. Validate Invoice: "INV-2025-001"
   (runs all fraud checks)

3. Get Invoice Status: "INV-2025-001"
   (should be VALIDATED if passed)
```

**Test Data:**
```json
{
  "invoiceId": "INV-2025-001",
  "agreementId": "AGR-2025-001",
  "invoiceNumber": "INV-2025-001",
  "quantity": "5",
  "pricePerUnit": "1000",
  "milestone": "1",
  "scanHash": "QmInvoiceScan123",
  "deliveryHash": "QmDeliveryProof456"
}
```

---

### 5. 🎯 ZK Invoice Verifier
**Contract:** `ZKInvoiceVerifier`  
**Purpose:** Zero-Knowledge proof generation and verification

**Note:** This contract generates ZK proofs for privacy-preserving invoice verification.

---

### 6. 🎭 Simple Receipt Images (ERC721 NFT)
**Contract:** `SimpleReceiptImages`  
**Purpose:** Mint NFTs for receipt images stored on IPFS

**Available Functions:**
- **Mint NFT (Store Image)** - Mint NFT with IPFS image CID
  - Input: IPFS CID
  - Output: TX Hash, Token ID, Minting confirmed
  - Creates: ERC721 NFT with tokenURI pointing to IPFS metadata

- **Get Image CID** - Retrieve IPFS CID from token ID
  - Input: Token ID
  - Output: IPFS CID of stored image

- **Get NFT Metadata** - Retrieve full NFT metadata
  - Input: Token ID
  - Output: Name, Description, Image URI, IPFS CID

- **Get NFT Balance** - Check user's receipt NFT count
  - Input: User Address
  - Output: Number of NFTs owned

**ERC721 Features:**
- Unique token for each receipt image
- IPFS-based metadata storage
- Standard ERC721 ownership and transfer
- Immutable receipt preservation

**Example Test Flow:**
```
1. Store Receipt Image:
   - Upload receipt to IPFS (get CID)
   - Call Mint NFT with CID
   - Receive Token ID

2. Get Image CID: Token ID
   (verify CID stored correctly)

3. Get NFT Metadata: Token ID
   (view complete metadata with image)

4. Get NFT Balance: "0x742d..."
   (check total receipts as NFTs)
```

**Test Data:**
```json
{
  "imageCID": "QmReceipt123456789",
  "tokenId": "1",
  "userAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f42bE"
}
```

---

## 🚀 Getting Started

### Prerequisites
1. ✅ Wallet connected (MetaMask or similar)
2. ✅ On Lisk Sepolia testnet (Chain ID: 4202)
3. ✅ Test ETH for gas fees
4. ✅ Account set up on Lisk Sepolia

### How to Use the Testing Interface

1. **Connect Wallet**
   - Navigate to `/connect`
   - Approve MetaMask connection
   - Ensure you're on Lisk Sepolia network

2. **Access Testing Suite**
   - Go to `/test/contracts`
   - Should see "🧪 Smart Contract Testing Suite" header

3. **Select Contract Tab**
   - Click on contract tab (Daily Limits, Agreements, Fraud, Invoices, NFT Receipts)

4. **Fill in Test Data**
   - Enter required parameters
   - Use sample data provided above

5. **Execute Function**
   - Click corresponding button
   - Monitor gas usage
   - Wait for transaction confirmation

6. **View Results**
   - Scroll to "📊 Results" section
   - See transaction hash and return values
   - Check for errors if needed

---

## 📊 Result Format

All test results display in JSON format:

```json
{
  "success": true,
  "txHash": "0x123abc...",
  "data": {
    "agreementId": "AGR-001",
    "status": "APPROVED",
    ...
  },
  "blockNumber": 12345,
  "gasUsed": "150000"
}
```

---

## ⚠️ Common Issues & Solutions

### Issue: "No accounts found"
**Solution:** 
- Create account in MetaMask
- Ensure you're logged in to MetaMask
- Try account selection again

### Issue: "Wrong network"
**Solution:**
- Open MetaMask
- Click network selector
- Search for "Lisk Sepolia"
- Add network if not found:
  - Chain ID: 4202
  - RPC: https://rpc.sepolia-api.lisk.com
  - Block Explorer: https://lisk-sepolia.blockscout.com

### Issue: "Insufficient balance"
**Solution:**
- Get test ETH from Lisk Sepolia faucet
- Use: https://faucet.lisk.com

### Issue: "Contract not initialized"
**Solution:**
- Ensure all 6 contracts are deployed on Lisk Sepolia
- Verify contract addresses in `src/utils/constants.js`
- Check contractABIs.js has all 6 ABIs

---

## 🔄 Test Workflows

### Complete End-to-End Flow
```
1. DailyLimit Manager
   └─ Set Category Limit

2. Agreement Manager
   └─ Create Agreement
   └─ Approve Agreement

3. Invoice Verification
   └─ Submit Invoice
   └─ Validate Invoice

4. NFT Manager
   └─ Mint Receipt NFT

5. Fraud Detection (Optional)
   └─ Check for fraud alerts
```

### Stress Testing
```
1. Create 10 different agreements
2. Submit 20 invoices for different agreements
3. Validate all invoices
4. Mint 50 receipt NFTs
5. Monitor gas usage and performance
```

---

## 📝 Testing Checklist

- [ ] Daily Limit Manager - all 4 functions working
- [ ] Agreement Manager - all 4 functions working
- [ ] Fraud Detection - both query functions working
- [ ] Invoice Verification - all 3 functions working
- [ ] NFT Manager - all 4 functions working
- [ ] Transaction hashes returned correctly
- [ ] Error handling working
- [ ] Results display properly
- [ ] No console errors
- [ ] Gas estimates reasonable

---

## 🔗 Contract Addresses

Update these in `src/utils/constants.js` with your deployed addresses:

```javascript
export const CONTRACT_ADDRESSES = {
  DAILY_LIMIT_MANAGER: "0x...",
  PURCHASE_AGREEMENT_MANAGER: "0x...",
  FRAUD_DETECTION: "0x...",
  ZK_INVOICE_VERIFIER: "0x...",
  INVOICE_VERIFICATION: "0x...",
  SIMPLE_RECEIPT_IMAGES: "0x...",
  HONK_VERIFIER: "0x...",
};
```

---

## 📚 Additional Resources

- **Smart Contract Source:** `/smart_contract/ProcurementSystem.sol`
- **NFT Contract:** `/smart_contract/SimpleReceiptImages.sol`
- **Test Hook:** `src/hooks/useBlockchainIntegration.js`
- **Service Layer:** `src/services/contractService.js`
- **Blockchain Config:** `src/utils/constants.js`

---

## 🎯 Next Steps

After successful testing:

1. **Deploy to Production**
   - Configure mainnet addresses
   - Update environment variables
   - Perform security audit

2. **Integrate into Main App**
   - Add contract calls to key pages
   - Implement error handling
   - Add user notifications

3. **Monitor Performance**
   - Track gas usage
   - Monitor transaction times
   - Log all contract interactions

4. **Security Review**
   - Audit smart contracts
   - Test edge cases
   - Verify access controls

---

## 🐛 Bug Reporting

If you encounter issues during testing:

1. Check browser console for errors
2. Verify contract addresses are correct
3. Ensure wallet is on correct network
4. Check that account has test ETH
5. Verify all ABIs are up-to-date

---

## ✅ Status: Production Ready

All 6 smart contracts are fully integrated and ready for testing!

🎉 **Testing Suite Active**
