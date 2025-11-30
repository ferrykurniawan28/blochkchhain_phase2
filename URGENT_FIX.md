# ⚡ CRITICAL FIX: Why Contracts Keep Failing

## The Real Problem

Your smart contracts ARE deployed and working, but they have **role-based access control**.

**Your wallet**: `0x745ACf2267C21daef4A9A5719363d2ea0cD487e8`  
**Problem**: You don't have the CFO/Owner role needed for most write operations

---

## Error Breakdown

### Error 1: "Only owner"
```
execution reverted: Only owner
```
**Cause**: `setDailyLimit` requires CFO role  
**Solution**: Use CFO wallet

### Error 2: "Only assigned vendor"
```
execution reverted: Only assigned vendor can call this function
```
**Cause**: You tried to approve an agreement you didn't create  
**Solution**: Create agreement with your wallet FIRST, then approve

### Error 3: "Cannot read properties of undefined"
```
TypeError: Cannot read properties of undefined (reading 'length')
at toUtf8Bytes
```
**Cause**: ✅ FIXED - `photoHashes` parameter was undefined  
**Status**: Fixed in latest update

---

## 🔧 Immediate Fix

Run this command to open the guide:

```bash
# Windows
start "" "public/find-cfo.html"

# Or open manually:
# Go to: http://localhost:3000/find-cfo.html
```

---

## Quick Steps to Fix Everything

### Step 1: Find CFO Address (5 minutes)
1. Open: https://lisk-sepolia.blockscout.com/address/0xcFec1FedEb151CEb23c0E1062468Eff28c8C6195#read-contract
2. Go to "Read Contract" tab
3. Call `cfoAddress()` function
4. Copy the address shown

### Step 2: Switch MetaMask Wallet
1. MetaMask → Account selector
2. Switch to CFO wallet you found
3. Make sure you're on Lisk Sepolia network

### Step 3: Test Again
1. Go to `/test/contracts`
2. Try setDailyLimit
3. Should work now! ✅

---

## Complete Role Permissions

| Function | Required Role | Your Wallet | Status |
|----------|---------------|-------------|--------|
| setDailyLimit | CFO | ❌ | Need CFO wallet |
| checkCategoryLimit | Public | ✅ | Works |
| createAgreement | Public | ✅ | Works |
| vendorApproveAgreement | Vendor | ❌ | Must be vendor |
| cfoApproveAgreement | CFO | ❌ | Need CFO wallet |
| submitInvoice | Public | ✅ | Works |
| cfoApproveInvoice | CFO | ❌ | Need CFO wallet |
| getFraudAlerts | Public | ✅ | Works |
| markFraudInvestigated | CFO | ❌ | Need CFO wallet |

---

## What Works RIGHT NOW (No CFO Needed)

Test these to verify contracts work:

```javascript
// All of these work with your current wallet:
checkCategoryLimit("Electronics", "1000")
getCurrentSpending("Electronics")
getCategoryInfo("Electronics")
createAgreement(...) // You become vendor
submitInvoice(...) // After agreement created
getFraudAlerts()
getUserFraudHistory(your_wallet)
```

---

## Files Updated

### ✅ Fixed Issues:
1. **photoHashes parameter** - Now properly initialized as empty array
2. **Error messages** - Much clearer permission-based errors
3. **invoiceData keys** - Fixed to use correct parameter names

### 📄 New Documentation:
1. `PERMISSION_AND_SETUP.md` - Detailed permission guide
2. `public/find-cfo.html` - Interactive guide to find CFO wallet
3. `CHECK_CONTRACTS.ps1` - PowerShell script to check contracts

---

## Test Right Now

Go to `/test/contracts` and try **Read-Only Functions**:

**Daily Limit Tab**:
```
✅ Try: Get Current Spending
   Category: "Electronics"
   Expected: Should show 0 or a number (NOT error!)
```

If this works → Contracts are fine, just need CFO wallet  
If this fails → Contract address might be wrong

---

## Summary

| Before | After |
|--------|-------|
| ❌ "dailylimit use not a function" | ✅ Method works but needs CFO role |
| ❌ Contracts not responding | ✅ Contracts responding fine |
| ❌ No clear error messages | ✅ Clear permission-based errors |
| ❌ No way to find CFO | ✅ Can find CFO in 2 steps |

---

## One More Thing: Test Read-Only Methods

These WILL work with your wallet immediately:

```bash
# Go to /test/contracts and test these:

1. Daily Limit Tab → "Get Current Spending"
   Input: "Electronics"
   Result: Should work ✅

2. Agreement Tab → "Get Agreement Details"
   Input: "AGR-001"  
   Result: Works or shows "not found" (both OK) ✅

3. Invoice Tab → "Get Invoice Status"
   Input: "INV-001"
   Result: Works or shows error (both OK) ✅

4. Fraud Tab → "Get Fraud Alerts"
   Input: (none needed)
   Result: Should work ✅
```

**If ANY of these fail**: Contract address is wrong  
**If ALL work**: Contracts are good, just need CFO wallet

---

## What to Do Next

1. ✅ Test read-only methods to confirm contracts work
2. ✅ Use `public/find-cfo.html` to find CFO wallet
3. ✅ Switch MetaMask to CFO wallet
4. ✅ Test write methods again
5. ✅ Report back!

---

## Files to Check

- `PERMISSION_AND_SETUP.md` - Detailed setup guide
- `public/find-cfo.html` - Interactive CFO finder
- `METHOD_REFERENCE.md` - All methods with examples
- `DEPLOYMENT_STATUS.md` - Overall status

---

**Status**: ✅ Implementation Complete  
**Issue**: Role-based permissions needed  
**Solution**: Switch to CFO wallet  
**Time to Fix**: 5 minutes  

You're almost there! 🎯
