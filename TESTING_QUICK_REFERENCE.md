# 🎯 Smart Contract Testing Quick Reference

## URL
```
/test/contracts
```

---

## 💰 Daily Limit Manager

### Set Daily Limit
```
Input: categoryName, limitAmount (wei)
Output: txHash, receipt
Gas: ~50,000
```

### Check Limit Available
```
Input: categoryName, amount (wei)
Output: boolean
Gas: ~10,000 (view)
```

### Get Current Spending
```
Input: categoryName
Output: uint256 (wei)
Gas: ~10,000 (view)
```

### Get Category Info
```
Input: categoryName
Output: CategoryLimit struct
Gas: ~10,000 (view)
```

---

## 📋 Purchase Agreement Manager

### Create Agreement
```
Input:
  - agreementId: string
  - vendorAddress: address
  - vendorName: string
  - category: string
  - itemName: string
  - specifications: string
  - pricePerUnit: uint256
  - quantity: uint256
  - startDate: uint256 (unix timestamp)
  - endDate: uint256 (unix timestamp)
  - paymentTerms: string
  - docHash: string

Output: txHash, agreementId, timestamp
Gas: ~150,000
```

### Approve Agreement
```
Input: agreementId
Output: txHash, approval confirmed
Gas: ~80,000
```

### Get Agreement Details
```
Input: agreementId
Output: PurchaseAgreement struct
Gas: ~10,000 (view)
```

### Get Agreement Status
```
Input: agreementId
Output: status enum (DRAFT/APPROVED/ACTIVE/etc)
Gas: ~10,000 (view)
```

---

## 🚨 Fraud Detection

### Get All Fraud Alerts
```
Input: none
Output: FraudAlert[] array
Includes:
  - alertId
  - invoiceId
  - submittedBy (address)
  - fraudType (string)
  - expectedValue (uint256)
  - submittedValue (uint256)
Gas: ~50,000 (view)
```

### Get User Fraud History
```
Input: userAddress
Output: FraudAlert[] array (user's alerts)
Gas: ~40,000 (view)
```

---

## 🧾 Enhanced Invoice Verification

### Submit Invoice
```
Input:
  - invoiceId: string
  - agreementId: string
  - invoiceNumber: string
  - invoiceDate: uint256 (unix)
  - deliveryDate: uint256 (unix)
  - quantity: uint256
  - pricePerUnit: uint256
  - milestone: uint256
  - scanHash: string (IPFS)
  - deliveryHash: string (IPFS)

Output: txHash, invoiceId
Gas: ~200,000
```

### Validate Invoice
```
Input: invoiceId
Output: 
  - validated: boolean
  - errors: string[] (empty if valid)
Gas: ~100,000
```

### Get Invoice Status
```
Input: invoiceId
Output: 
  - status: enum
  - totalAmount: uint256
  - isFraudulent: boolean
Gas: ~10,000 (view)
```

---

## 🎭 Simple Receipt Images (ERC721)

### Mint NFT (Store Image)
```
Input: imageCID (string - IPFS CID)
Output:
  - txHash
  - tokenId (uint256)
  - success: boolean
Gas: ~150,000
```

### Get Image CID
```
Input: tokenId (uint256)
Output: imageCID (string)
Gas: ~10,000 (view)
```

### Get NFT Metadata
```
Input: tokenId (uint256)
Output:
  - name: string
  - description: string
  - imageURI: string
  - imageCID: string
Gas: ~15,000 (view)
```

### Get NFT Balance
```
Input: userAddress
Output: balanceOf (uint256)
Gas: ~10,000 (view)
```

---

## 🔑 Key Contract Addresses

Location: `src/utils/constants.js` → `CONTRACT_ADDRESSES`

```javascript
DAILY_LIMIT_MANAGER: "0x..."
PURCHASE_AGREEMENT_MANAGER: "0x..."
FRAUD_DETECTION: "0x..."
ZK_INVOICE_VERIFIER: "0x..."
INVOICE_VERIFICATION: "0x..."
SIMPLE_RECEIPT_IMAGES: "0x..."
HONK_VERIFIER: "0x..."
```

---

## ⛽ Gas Estimate Summary

| Operation | Est. Gas | Category |
|-----------|----------|----------|
| Set Limit | 50K | Write |
| Create Agreement | 150K | Write |
| Approve Agreement | 80K | Write |
| Submit Invoice | 200K | Write |
| Validate Invoice | 100K | View |
| Mint NFT | 150K | Write |
| Get Info | 10-15K | View |

**Total Estimate for Full Test:** ~730,000 gas
**On Lisk Sepolia:** Very cheap (<$1 USD)

---

## 🧪 Sample Test Data

### Daily Limit
```json
{
  "categoryName": "Electronics",
  "limitAmount": "1000000000000000000"
}
```

### Agreement
```json
{
  "agreementId": "AGR-2025-001",
  "vendorName": "Tech Corp",
  "category": "Electronics",
  "itemName": "Laptops",
  "specifications": "Dell XPS 13",
  "pricePerUnit": "1000000000000000000",
  "quantity": "5",
  "paymentTerms": "Net 30"
}
```

### Invoice
```json
{
  "invoiceId": "INV-2025-001",
  "agreementId": "AGR-2025-001",
  "invoiceNumber": "INV-2025-0001",
  "quantity": "5",
  "pricePerUnit": "1000000000000000000",
  "milestone": "1",
  "scanHash": "QmSampleHash123",
  "deliveryHash": "QmDeliveryHash456"
}
```

### NFT
```json
{
  "imageCID": "QmReceipt123456789abcdef",
  "tokenId": "1"
}
```

---

## 📱 Response Format

### Success
```json
{
  "success": true,
  "data": {...},
  "txHash": "0x123...",
  "blockNumber": 12345
}
```

### Error
```json
{
  "success": false,
  "error": "Error message here",
  "code": "ERROR_CODE"
}
```

---

## 🔗 Blockchain Explorer
**Lisk Sepolia:** https://lisk-sepolia.blockscout.com

Search for:
- Transaction hashes (0x...)
- Contract addresses (0x...)
- Account addresses (0x...)

---

## 💡 Tips

1. **Start with view functions** (no gas cost)
2. **Use same test IDs** across related operations
3. **Check results in explorer** after transactions
4. **Keep track of created IDs** for future tests
5. **Use console logs** to debug issues
6. **Copy CIDs from successful runs** for NFT tests

---

## ✅ Verification Checklist

- [ ] Can see all 5 contract tabs
- [ ] Can input test data
- [ ] Can execute functions
- [ ] Results display in JSON
- [ ] Transaction hashes are valid (0x...)
- [ ] Gas estimates show
- [ ] No console errors
- [ ] Can copy results
- [ ] Can refresh and test again
- [ ] All contracts initialized

---

## 🚀 Ready to Test!

Navigate to `/test/contracts` and start testing all 6 smart contracts!
