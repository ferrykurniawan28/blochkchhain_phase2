# 🚨 CRITICAL: Smart Contracts Have Permission Restrictions

## Problem Summary

Your wallet (`0x745ACf2267C21daef4A9A5719363d2ea0cD487e8`) is NOT authorized for these operations:

1. **setDailyLimit** - Requires CFO role ❌
2. **createAgreement** - Requires specific permissions ❌  
3. **vendorApproveAgreement** - Requires being the vendor ❌
4. **submitInvoice** - Depends on agreement existing ❌

---

## Error Analysis

### Error 1: "Only owner" (Daily Limit Manager)
```
Error: execution reverted: Only owner
```
- **Cause**: CFO address set during deployment is different from your wallet
- **Your wallet**: `0x745ACf2267C21daef4A9A5719363d2ea0cD487e8`
- **Need**: Owner/CFO wallet to be the one calling this

### Error 2: "Only assigned vendor can call this function"
```
Error: execution reverted: Only assigned vendor can call this function
```
- **Cause**: You didn't create the agreement with your wallet as vendor
- **Solution**: Create agreement first, THEN approve with same wallet

### Error 3: "Cannot read properties of undefined (reading 'length')"
```
Error at toUtf8Bytes - photoHashes undefined
```
- **Cause**: ✅ FIXED - Was missing photoHashes array
- **Status**: Fixed in hook

---

## Solution: Use Correct Wallets

### Option 1: Re-deploy Contracts with Your Address as Owner ⭐ RECOMMENDED
```bash
# Edit deployment script to use YOUR wallet as CFO/owner
# Then redeploy all contracts:

npx hardhat deploy --network lisk-sepolia --force
```

### Option 2: Use Owner Wallet for All Operations
If contracts were deployed with a different wallet, you need that wallet's private key or MetaMask account.

Ask the person who deployed these contracts for the **CFO/Owner wallet** that was used during deployment.

---

## Testing Procedure (Using Correct Roles)

### Step 1: Setup Correct Wallet
**Needed**: Wallet that has CFO role in DailyLimitManager contract

```javascript
// This wallet must be the one that:
// - Deployed DailyLimitManager
// - Is set as cfoAddress in constructor
```

### Step 2: Switch to Owner Wallet
1. Open MetaMask
2. Switch to the wallet with CFO/Owner role
3. Go back to `/test/contracts`
4. Try the operations again

### Step 3: Test in Correct Order

**For Daily Limit Manager**:
```
1. Use CFO wallet
2. setDailyLimit ("Electronics", "5000")  ← Only CFO can do
3. Switch to any wallet
4. checkCategoryLimit ("Electronics", "1000")  ← Anyone can check
```

**For Purchase Agreement**:
```
1. Any wallet can createAgreement (vendor = their address)
2. Same wallet approveAgreement (must be vendor)
3. CFO wallet cfoApproveAgreement
```

**For Invoice**:
```
1. Agreement must exist first
2. submitInvoice (any wallet)
3. CFO wallet approveInvoice
```

---

## Find the CFO Wallet

### Method 1: Check Smart Contract on BlockScout
1. Go to: `https://lisk-sepolia.blockscout.com`
2. Search: `0xcFec1FedEb151CEb23c0E1062468Eff28c8C6195` (DailyLimitManager)
3. Go to "Read Contract"
4. Call `cfoAddress()` 
5. That's the wallet you need to use ← **THIS WALLET**

### Method 2: Check Deployment Logs
```bash
# Look for deployment output showing:
# "DailyLimitManager deployed to: 0x... with CFO: 0x..."
```

### Method 3: Contact Deployment Team
Ask whoever deployed the contracts which wallet address was set as the CFO/Owner.

---

## Quick Fix: Test Without Permissions

### Use Read-Only Methods (No Permissions Needed)
These work with ANY wallet:

✅ `checkCategoryLimit` - Check if spending allowed  
✅ `getCurrentSpending` - Get current spending  
✅ `getCategoryInfo` - Get category details  
✅ `getAgreementDetails` - Get agreement info  
✅ `getAgreementStatus` - Get agreement status  
✅ `getInvoiceStatus` - Get invoice status  
✅ `getFraudAlerts` - Get fraud list  
✅ `getUserFraudHistory` - Get user's history  

**Test these first to verify contracts work!**

---

## Recommended Quick Testing

### Step 1: Test Read-Only Methods
```
1. Go to /test/contracts
2. Test "Get Category Info" for "Electronics"
   → Should work with any wallet
   
3. Test "Get Current Spending" for "Electronics"
   → Should return a number or "0"
```

### Step 2: If Read-Only Works
Then the **contracts ARE deployed correctly**, just permission issues.

### Step 3: Get CFO Wallet
- Use BlockScout method above
- Contact deployer team
- Re-deploy if needed

### Step 4: Switch to CFO Wallet
- Once you have CFO address
- Switch MetaMask to that wallet
- Try write methods again

---

## Complete Wallet Permission Matrix

| Operation | Required Wallet | Status |
|-----------|-----------------|--------|
| setDailyLimit | CFO ❌ | Owner only |
| checkCategoryLimit | Any ✅ | Public |
| createAgreement | Any ✅ | Public (vendor=caller) |
| vendorApproveAgreement | Vendor ❌ | Must be vendor from agreement |
| cfoApproveAgreement | CFO ❌ | CFO only |
| submitInvoice | Any ✅ | Public (needs agreement) |
| validateInvoice | Any ✅ | Public |
| cfoApproveInvoice | CFO ❌ | CFO only |
| getFraudAlerts | Any ✅ | Public |
| markFraudInvestigated | CFO ❌ | CFO only |

---

## Next Actions

### Immediate (Right Now)
1. Test read-only methods to confirm contracts work
2. Check `/debug` page to see which contracts initialized
3. Use BlockScout to find CFO address

### Short Term (Next 10 minutes)
1. Switch to CFO wallet
2. Try write operations again
3. Monitor transaction status on explorer

### If Still Failing
1. Verify contract addresses are correct (use BlockScout)
2. Check contract ABI matches deployed contract
3. Verify contracts exist at those addresses

---

## Test Read-Only Methods Right Now

Go to `/test/contracts` and try:

**Daily Limit Tab**:
```
✅ Get Current Spending: "Electronics"
   Expected: Number or [object Object] (but should work)

✅ Get Category Info: "Electronics"
   Expected: Category details
```

**Result**: If these work = contracts are deployed correctly  
If these fail = contracts don't exist at those addresses

---

## Contact Information

**Need to:**
- Find CFO wallet address?
- Verify contract deployment?
- Re-deploy contracts?

**Action**: Contact the person/team who deployed these contracts to Lisk Sepolia.

---

**Status**: Contracts deployed but permission-restricted ⚠️  
**Solution**: Use correct wallet with required role  
**Test**: Run read-only methods first to verify contracts work
