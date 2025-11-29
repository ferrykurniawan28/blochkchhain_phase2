# 🚀 QUICK REFERENCE - Smart Contract Integration

## Files You Need to Know

### 📂 Frontend Files
```
src/
├── utils/
│   ├── contractABIs.js           ← Contract function definitions
│   ├── contractHelpers.js        ← Helper utilities
│   └── constants.js              ← Config & contract addresses
├── services/
│   ├── api.js                    ← Backend API calls
│   └── contractService.js        ← Smart contract operations
├── context/
│   └── Web3Context.jsx           ← Wallet & contract connection
├── hooks/
│   └── useBlockchainIntegration.js ← React hook for components
└── pages/
    ├── AgreementCreate.jsx       ← [UPDATE NEEDED]
    ├── CFOApprovals.jsx          ← [UPDATE NEEDED]
    └── ReceiptDetail.jsx         ← [UPDATE NEEDED]
```

### 📂 Backend Files
```
web3-receipt-backend/
└── src/
    └── server.ts                 ← 8 new contract endpoints
```

---

## 🔗 Usage Examples

### Example 1: Submit Invoice to Blockchain
```jsx
import useBlockchainIntegration from "../hooks/useBlockchainIntegration";
import { createInvoicePayload } from "../utils/contractHelpers";

function ReceiptDetail() {
  const { submitInvoice, isLoading, error, txHash } = useBlockchainIntegration();

  const handleSubmit = async () => {
    const payload = createInvoicePayload({
      invoiceId: "INV-2025-001",
      agreementId: "AGR-2025-001",
      invoiceNumber: "INV-123",
      invoiceDate: new Date(),
      deliveryDate: new Date(),
      quantity: 5,
      pricePerUnit: 100,
      invoiceScanHash: "QmXxxxx...",
      deliveryNoteHash: "QmYyyy...",
    });

    const result = await submitInvoice(payload);
    if (result) {
      console.log("✅ Success! TX:", result.txHash);
    }
  };

  return (
    <div>
      <button onClick={handleSubmit} disabled={isLoading}>
        Submit to Blockchain
      </button>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {txHash && <p style={{ color: "green" }}>✅ TX: {txHash.slice(0, 10)}...</p>}
    </div>
  );
}
```

### Example 2: Check Daily Limit
```jsx
import useBlockchainIntegration from "../hooks/useBlockchainIntegration";

function UploadReceipt() {
  const { checkLimit } = useBlockchainIntegration();

  const handleCheckLimit = async () => {
    const isAllowed = await checkLimit("Electronics", 1000);
    if (isAllowed) {
      alert("✅ Within daily limit!");
    } else {
      alert("❌ Exceeds daily limit!");
    }
  };

  return <button onClick={handleCheckLimit}>Check Limit</button>;
}
```

### Example 3: Listen to Events
```jsx
import { useEffect } from "react";
import useBlockchainIntegration from "../hooks/useBlockchainIntegration";

function CFODashboard() {
  const { listenToFraudEvents } = useBlockchainIntegration();

  useEffect(() => {
    listenToFraudEvents((event) => {
      console.log("🚨 Fraud Alert!", event);
      alert(`Fraud detected: ${event.fraudType}`);
    });
  }, [listenToFraudEvents]);

  return <div>Monitoring fraud events...</div>;
}
```

---

## 🎯 What Each File Does

| File | Purpose | Key Exports |
|------|---------|------------|
| `contractABIs.js` | Contract function signatures | `CONTRACT_ABIS.DAILY_LIMIT_MANAGER`, etc. |
| `contractService.js` | Centralized contract operations | `submitInvoice()`, `approveAgreement()`, etc. |
| `contractHelpers.js` | Utilities for contract work | `parseContractError()`, `createInvoicePayload()` |
| `useBlockchainIntegration.js` | React hook | `submitInvoice`, `createAgreement`, `isLoading` |
| `Web3Context.jsx` | Wallet connection & contracts | `useWeb3()` context |

---

## 🔄 Data Flow

```
User Action in Component
    ↓
useBlockchainIntegration() hook
    ↓
ContractService method
    ↓
Web3Context (ethers.js)
    ↓
Smart Contract on Blockchain
    ↓
Backend /api/contracts/* endpoint
    ↓
Database Sync
    ↓
UI Update with TX Hash
```

---

## ⚙️ Setup Checklist

- [ ] Contract addresses in `.env` or `constants.js`
- [ ] Backend server running on `localhost:4000`
- [ ] MetaMask connected to Lisk Sepolia (Chain ID: 4202)
- [ ] Testnet tokens for gas (from faucet)
- [ ] Import hooks/services in your pages

---

## 🧪 Testing Steps

1. **Connect Wallet**
   ```jsx
   const { connectWallet } = useWeb3();
   await connectWallet();
   ```

2. **Create Agreement**
   ```jsx
   const { createAgreement } = useBlockchainIntegration();
   const result = await createAgreement(agreementData);
   ```

3. **Check Explorer**
   - Go to: https://lisk-sepolia.blockscout.com/tx/{txHash}
   - Verify transaction status

4. **Check Database**
   - Query `/api/agreements` endpoint
   - Verify `tx_hash` is saved

---

## 🚨 Error Handling

```jsx
const { error, clearError } = useBlockchainIntegration();

if (error) {
  console.error("Error:", error);
  // Error is already user-friendly from parseContractError()
  clearError();
}
```

Common errors:
- "Insufficient funds for transaction" → Low balance
- "User rejected the transaction" → User cancelled MetaMask
- "Transaction failed - validation failed" → Contract validation error
- "Please switch to Lisk Sepolia network" → Wrong network

---

## 📊 Contract Methods Reference

### DailyLimitManager
```javascript
setDailyLimit(categoryName, limitAmount) → receipt
checkCategoryLimit(categoryName, amount) → boolean
getCurrentSpending(categoryName) → amount
getCategoryLimit(categoryName) → categoryInfo
```

### PurchaseAgreementManager
```javascript
createAgreement(agreementData) → receipt
vendorApproveAgreement(agreementId) → receipt
cfoApproveAgreement(agreementId) → receipt
getAgreementDetails(agreementId) → agreement
checkAgreementValidity(agreementId) → boolean
```

### InvoiceVerification
```javascript
submitInvoice(invoiceData) → receipt
validateInvoice(invoiceId) → (isValid, errors)
cfoApproveInvoice(invoiceId, reason) → receipt
cfoRejectInvoice(invoiceId, reason) → receipt
getInvoiceStatus(invoiceId) → invoice
```

---

## 🔗 Useful Links

- **Block Explorer**: https://lisk-sepolia.blockscout.com
- **Testnet Faucet**: https://sepolia-faucet.pk910.de
- **Ethers.js Docs**: https://docs.ethers.org
- **Lisk Docs**: https://docs.lisk.com

---

## 📝 Deployment Checklist

Before going to production:

- [ ] Update contract addresses for mainnet
- [ ] Update RPC URL to mainnet endpoint
- [ ] Change CHAIN_ID to mainnet value
- [ ] Update explorer URL
- [ ] Have enough testnet tokens
- [ ] Test all flows end-to-end
- [ ] Enable logging for debugging
- [ ] Test error scenarios
- [ ] Load test the backend

---

## 🆘 Common Issues & Solutions

**Issue**: "Contract not initialized"
- **Solution**: Make sure Web3Context provider wraps your app

**Issue**: "Transaction pending"
- **Solution**: Wait for confirmation, check Blockscout for status

**Issue**: "Call failed: Validation error"
- **Solution**: Check contract state, ensure agreement is active

**Issue**: "Insufficient gas"
- **Solution**: Lower gas price or wait for network congestion to decrease

---

## 📞 Integration Support

If you need help with:
1. **Connecting a new component** → Use the examples above
2. **Adding a new contract method** → Add to contractService.js
3. **Event listening** → Use listenTo* methods from hook
4. **Database sync** → Call /api/contracts/sync-* endpoints

---

**All Files Created**: ✅
**Integration Ready**: ✅
**Documentation Complete**: ✅

Happy coding! 🚀
