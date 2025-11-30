ACTUAL ROOT CAUSE - FINANCE TEAM PERMISSION
================================================

THE REAL ISSUE:
You are testing with wallet: 0x745ACf2267C21daef4A9A5719363d2ea0cD487e8

The contracts deployed have these modifiers on write operations:
- createAgreement() → requires onlyFinanceTeam
- submitInvoice() → requires onlyFinanceTeam
- approveInvoice() → requires onlyFinanceTeam
- createAgreementDraft() → requires onlyFinanceTeam

But your wallet is NOT in the finance team list, so ALL write operations fail with:
"Only finance team can call this function"

WHY THIS MATTERS:
================================================
Read-only operations (view functions) work fine:
✅ getCategoryInfo() - works
✅ getAgreementDetails() - works
✅ checkLimitAvailable() - works
✅ getAllAgreements() - works

Write operations REQUIRE finance team role:
❌ setCategoryLimit() - fails
❌ createAgreementDraft() - fails (reverts with no reason)
❌ submitInvoice() - fails
❌ approveInvoice() - fails

THE SOLUTION:
================================================

OPTION 1 (Recommended): Use setup-finance-team.js
1. Get the CFO private key from deployment output
2. Create .env file with: PRIVATE_KEY=0x...
3. Run: node setup-finance-team.js
4. This calls addFinanceTeam() and adds your wallet

OPTION 2: Manual on BlockScout
1. Switch MetaMask to CFO wallet (who deployed contracts)
2. Go to https://lisk-sepolia.blockscout.com/address/0x855499Cf21CB94b9Ee3F1b2B7d60457572e7e6c3
3. Click "Write Contract"
4. Call addFinanceTeam() with: 0x745ACf2267C21daef4A9A5719363d2ea0cD487e8
5. Confirm transaction
6. Repeat for InvoiceVerification contract: 0x980e46c1Ec1621a48c7F577e1c5C6A2DBB89CC58

OPTION 3: Re-deploy contracts with your wallet as finance team
This requires re-deployment, not recommended.

VERIFICATION:
================================================
After setup, verify on BlockScout:
1. Go to: https://lisk-sepolia.blockscout.com/address/0x855499Cf21CB94b9Ee3F1b2B7d60457572e7e6c3
2. Click "Read Contract"
3. Find: isFinanceTeam(address)
4. Enter: 0x745ACf2267C21daef4A9A5719363d2ea0cD487e8
5. Click "Query"
6. Result should be: true ✅

ONCE SETUP IS COMPLETE:
================================================
You can then:
✅ Create purchase agreements
✅ Submit invoices on-chain
✅ Approve invoices
✅ Set daily limits per category
✅ All other finance team operations

ERRORS YOU'RE SEEING:
================================================
"Only finance team can call this function" → Not added to finance team yet
"execution reverted" (no reason) → Usually caused by permission denied
"UNPREDICTABLE_GAS_LIMIT" → Gas estimation fails because tx would revert anyway

These ALL go away once your wallet is added to finance team.

QUICK SETUP LINKS:
================================================
- Setup HTML page: http://localhost:3000/setup-finance.html
- BlockScout - PurchaseAgreementManager: https://lisk-sepolia.blockscout.com/address/0x855499Cf21CB94b9Ee3F1b2B7d60457572e7e6c3
- BlockScout - InvoiceVerification: https://lisk-sepolia.blockscout.com/address/0x980e46c1Ec1621a48c7F577e1c5C6A2DBB89CC58
- Contract Tester: http://localhost:3000/test/contracts

START HERE:
================================================
1. node setup-finance-team.js
2. Wait for success message
3. Go to http://localhost:3000/test/contracts
4. Try creating agreement or submitting invoice
5. Should work now! ✅
