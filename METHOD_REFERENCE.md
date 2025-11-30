# Smart Contract Methods Quick Reference

## 🔌 Hook Import
```javascript
import { useBlockchainIntegration } from "../hooks/useBlockchainIntegration";

const {
  // State
  isLoading,
  error,
  txHash,
  isConnected,
  account,
  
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
} = useBlockchainIntegration();
```

---

## 💰 Daily Limit Manager Methods

### `setDailyLimit(categoryName, limitAmount)`
**Purpose**: Set daily spending limit for a category

**Parameters**:
- `categoryName` (string): Category name (e.g., "Electronics")
- `limitAmount` (string | number): Limit in wei or formatted amount

**Returns**: `{ success: boolean, txHash: string, receipt: object }`

**Example**:
```javascript
const result = await setDailyLimit("Electronics", "5000");
```

---

### `checkCategoryLimit(categoryName, amount)`
**Purpose**: Check if amount is available under daily limit

**Parameters**:
- `categoryName` (string): Category name
- `amount` (string | number): Amount to check

**Returns**: `{ success: boolean, isAvailable: boolean }`

**Example**:
```javascript
const result = await checkCategoryLimit("Electronics", "1000");
if (result.isAvailable) {
  console.log("Amount is within limit");
}
```

---

### `getCurrentSpending(categoryName)`
**Purpose**: Get current day's spending for category

**Parameters**:
- `categoryName` (string): Category name

**Returns**: `{ success: boolean, amount: string }`

**Example**:
```javascript
const result = await getCurrentSpending("Electronics");
console.log("Current spending:", result.amount);
```

---

### `getCategoryInfo(categoryName)`
**Purpose**: Get full category information

**Parameters**:
- `categoryName` (string): Category name

**Returns**: `{ success: boolean, data: { categoryName, dailyLimit, currentSpending, lastResetTimestamp, isActive } }`

**Example**:
```javascript
const result = await getCategoryInfo("Electronics");
console.log("Limit:", result.data.dailyLimit);
console.log("Current:", result.data.currentSpending);
```

---

## 📝 Purchase Agreement Manager Methods

### `createAgreement(agreementId, vendorAddress, vendorName, category, itemName, specifications, pricePerUnit, quantity, startDate, endDate, paymentTerms, docHash)`
**Purpose**: Create a new purchase agreement

**Parameters**:
- `agreementId` (string): Unique agreement ID
- `vendorAddress` (string): Vendor's wallet address (0x...)
- `vendorName` (string): Vendor name
- `category` (string): Category (e.g., "Electronics")
- `itemName` (string): Item name (e.g., "Laptops")
- `specifications` (string): Item specs (e.g., "Dell XPS 13")
- `pricePerUnit` (string | number): Price per unit
- `quantity` (string | number): Total quantity
- `startDate` (number): Unix timestamp (seconds)
- `endDate` (number): Unix timestamp (seconds)
- `paymentTerms` (string): Payment terms (e.g., "Net 30")
- `docHash` (string): IPFS hash of document (e.g., "QmXxxx")

**Returns**: `{ success: boolean, txHash: string, receipt: object }`

**Example**:
```javascript
const now = Math.floor(Date.now() / 1000);
const result = await createAgreement(
  "AGR-2024-001",
  "0x742d35Cc6634C0532925a3b844Bc9e7595f42e0b",
  "Acme Corp",
  "Electronics",
  "Laptops",
  "Dell XPS 13 i7",
  "1200",
  "10",
  now,
  now + (30 * 86400),
  "Net 30",
  "QmAbCdEf123"
);
```

---

### `approveAgreement(agreementId)`
**Purpose**: Approve agreement as vendor

**Parameters**:
- `agreementId` (string): Agreement ID

**Returns**: `{ success: boolean, txHash: string, receipt: object }`

**Example**:
```javascript
const result = await approveAgreement("AGR-2024-001");
```

---

### `rejectAgreement(agreementId, reason)`
**Purpose**: Reject agreement as vendor

**Parameters**:
- `agreementId` (string): Agreement ID
- `reason` (string): Rejection reason

**Returns**: `{ success: boolean, txHash: string, receipt: object }`

**Example**:
```javascript
const result = await rejectAgreement("AGR-2024-001", "Price too low");
```

---

### `cfoApproveAgreement(agreementId)`
**Purpose**: Approve agreement as CFO

**Parameters**:
- `agreementId` (string): Agreement ID

**Returns**: `{ success: boolean, txHash: string, receipt: object }`

**Example**:
```javascript
const result = await cfoApproveAgreement("AGR-2024-001");
```

---

### `getAgreementDetails(agreementId)`
**Purpose**: Get full agreement details

**Parameters**:
- `agreementId` (string): Agreement ID

**Returns**: `{ success: boolean, data: { agreementId, vendorAddress, vendorName, category, itemName, specifications, pricePerUnit, totalQuantity, remainingQuantity, startDate, endDate, paymentTerms, isActive, vendorApproved, cfoApproved } }`

**Example**:
```javascript
const result = await getAgreementDetails("AGR-2024-001");
console.log("Vendor:", result.data.vendorName);
console.log("Status:", result.data.cfoApproved ? "CFO Approved" : "Pending");
```

---

### `getAgreementStatus(agreementId)`
**Purpose**: Get agreement status enum

**Parameters**:
- `agreementId` (string): Agreement ID

**Returns**: `{ success: boolean, status: "DRAFT" | "VENDOR_APPROVED" | "CFO_APPROVED" | "ACTIVE" | "REJECTED" | "NEGOTIATING" }`

**Example**:
```javascript
const result = await getAgreementStatus("AGR-2024-001");
console.log("Status:", result.status);
```

---

## 📄 Invoice Verification Methods

### `submitInvoice(invoiceId, agreementId, invoiceNumber, invoiceDate, deliveryDate, quantity, pricePerUnit, milestone, scanHash, deliveryHash)`
**Purpose**: Submit invoice for verification

**Parameters**:
- `invoiceId` (string): Unique invoice ID
- `agreementId` (string): Related agreement ID
- `invoiceNumber` (string): Invoice number
- `invoiceDate` (number): Unix timestamp
- `deliveryDate` (number): Unix timestamp
- `quantity` (string | number): Delivered quantity
- `pricePerUnit` (string | number): Price per unit
- `milestone` (string | number): Milestone number
- `scanHash` (string): IPFS hash of invoice scan
- `deliveryHash` (string): IPFS hash of delivery proof

**Returns**: `{ success: boolean, txHash: string, receipt: object }`

**Example**:
```javascript
const now = Math.floor(Date.now() / 1000);
const result = await submitInvoice(
  "INV-2024-001",
  "AGR-2024-001",
  "INV-12345",
  now,
  now + 86400,
  "10",
  "1200",
  "1",
  "QmInvoice123",
  "QmDelivery456"
);
```

---

### `validateInvoice(invoiceId)`
**Purpose**: Validate invoice data

**Parameters**:
- `invoiceId` (string): Invoice ID

**Returns**: `{ success: boolean, isValid: boolean, errors: string[] }`

**Example**:
```javascript
const result = await validateInvoice("INV-2024-001");
if (result.isValid) {
  console.log("Invoice is valid");
} else {
  console.log("Errors:", result.errors);
}
```

---

### `getInvoiceStatus(invoiceId)`
**Purpose**: Get invoice status and details

**Parameters**:
- `invoiceId` (string): Invoice ID

**Returns**: `{ success: boolean, data: { invoiceId, agreementId, status, totalAmount, requiresCFOApproval, isFraudulent, fraudType, submittedAt } }`

**Example**:
```javascript
const result = await getInvoiceStatus("INV-2024-001");
console.log("Amount:", result.data.totalAmount);
console.log("Status:", result.data.status);
```

---

## 🚨 Fraud Detection Methods

### `getFraudAlerts()`
**Purpose**: Get all fraud alerts

**Parameters**: None

**Returns**: `{ success: boolean, data: [ { alertId, invoiceId, fraudType, timestamp, investigated, expectedValue, submittedValue } ] }`

**Example**:
```javascript
const result = await getFraudAlerts();
result.data.forEach(alert => {
  console.log(`Alert ${alert.alertId}: ${alert.fraudType}`);
});
```

---

### `getUserFraudHistory(userAddress)`
**Purpose**: Get fraud history for user

**Parameters**:
- `userAddress` (string): User's wallet address (optional, defaults to current account)

**Returns**: `{ success: boolean, data: [ { alertId, invoiceId, fraudType, timestamp } ] }`

**Example**:
```javascript
const result = await getUserFraudHistory("0x742d35Cc6634C0532925a3b844Bc9e7595f42e0b");
console.log("User has", result.data.length, "fraud alerts");
```

---

### `markFraudInvestigated(alertId, notes)`
**Purpose**: Mark fraud alert as investigated

**Parameters**:
- `alertId` (number | string): Alert ID
- `notes` (string): Investigation notes

**Returns**: `{ success: boolean, txHash: string, receipt: object }`

**Example**:
```javascript
const result = await markFraudInvestigated("1", "Verified as legitimate");
```

---

## 🎨 NFT Manager Methods

### `storeReceiptImage(imageCID)`
**Purpose**: Mint NFT for receipt image

**Parameters**:
- `imageCID` (string): IPFS CID of image (e.g., "QmXxxx")

**Returns**: `{ success: boolean, txHash: string, tokenId: string }`

**Example**:
```javascript
const result = await storeReceiptImage("QmXxxx123456789");
console.log("NFT Token ID:", result.tokenId);
```

---

### `getReceiptImageCID(tokenId)`
**Purpose**: Get IPFS CID for NFT

**Parameters**:
- `tokenId` (number | string): Token ID

**Returns**: `{ success: boolean, cid: string }`

**Example**:
```javascript
const result = await getReceiptImageCID("1");
console.log("Image CID:", result.cid);
```

---

### `getReceiptNFTMetadata(tokenId)`
**Purpose**: Get NFT metadata

**Parameters**:
- `tokenId` (number | string): Token ID

**Returns**: `{ success: boolean, data: { name, description, image, attributes } }`

**Example**:
```javascript
const result = await getReceiptNFTMetadata("1");
console.log("Metadata:", result.data);
```

---

### `getReceiptNFTBalance(userAddress)`
**Purpose**: Get user's NFT balance

**Parameters**:
- `userAddress` (string): User's wallet address (optional, defaults to current account)

**Returns**: `{ success: boolean, balance: number }`

**Example**:
```javascript
const result = await getReceiptNFTBalance();
console.log("User has", result.balance, "receipt NFTs");
```

---

## 🎯 Error Handling Patterns

### Pattern 1: Async/Await with Try-Catch
```javascript
try {
  const result = await createAgreement(...);
  if (result.success) {
    console.log("Success:", result.txHash);
  } else {
    console.error("Failed:", result.error);
  }
} catch (err) {
  console.error("Error:", err.message);
}
```

### Pattern 2: Checking Hook State
```javascript
const { createAgreement, isLoading, error, txHash } = useBlockchainIntegration();

useEffect(() => {
  if (error) {
    toast.error(error);
  }
}, [error]);

if (isLoading) return <Spinner />;
if (txHash) return <TxLink hash={txHash} />;
```

### Pattern 3: With Timeout
```javascript
const timeoutPromise = new Promise((_, reject) =>
  setTimeout(() => reject(new Error("Timeout")), 30000)
);

try {
  const result = await Promise.race([
    createAgreement(...),
    timeoutPromise
  ]);
} catch (err) {
  console.error("Operation timed out or failed");
}
```

---

## 📊 Data Type Reference

### Addresses
- Always start with "0x"
- 42 characters total (0x + 40 hex chars)
- Example: `0x742d35Cc6634C0532925a3b844Bc9e7595f42e0b`

### Timestamps
- Unix timestamps (seconds, not milliseconds)
- Example: `Math.floor(Date.now() / 1000)`

### Amounts
- String or number
- No decimal points (use wei/smallest unit)
- Example: `"1000"` for 1000 wei

### IPFS CIDs
- Start with "Qm"
- 46-50 characters
- Example: `"QmXxxx123456789abcdefghijklmnop"`

### Enum Values
- Agreement Status: "DRAFT", "VENDOR_APPROVED", "CFO_APPROVED", "ACTIVE", "REJECTED", "NEGOTIATING"
- Invoice Status: varies by contract implementation

---

## ✅ Testing Checklist

- [ ] Connect wallet on Lisk Sepolia
- [ ] Set Daily Limit for "Electronics"
- [ ] Check Category Limit is available
- [ ] Get Current Spending
- [ ] Get Category Info
- [ ] Create Agreement
- [ ] Get Agreement Details
- [ ] Approve Agreement
- [ ] CFO Approve Agreement
- [ ] Submit Invoice
- [ ] Validate Invoice
- [ ] Get Invoice Status
- [ ] Get Fraud Alerts
- [ ] Mark Alert as Investigated
- [ ] Store Receipt Image (NFT)
- [ ] Get Receipt Balance

---

## 🔗 Related Files

- Hook: `src/hooks/useBlockchainIntegration.js`
- Service: `src/services/contractService.js`
- Context: `src/context/Web3Context.jsx`
- Constants: `src/utils/constants.js`
- ABIs: `src/utils/contractABIs.js`
- Helpers: `src/utils/contractHelpers.js`
- Tester: `src/pages/SmartContractTester.jsx`
- Debug: `src/pages/DebugInfo.jsx`

---

**Last Updated**: Now  
**Status**: ✅ All methods implemented and ready to use
