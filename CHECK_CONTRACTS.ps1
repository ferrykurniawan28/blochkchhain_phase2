# Script to check contract addresses and owner/CFO on Lisk Sepolia BlockScout
# Run: powershell -ExecutionPolicy Bypass -File CHECK_CONTRACTS.ps1

Write-Host "🔍 Checking Smart Contract Deployment Status on Lisk Sepolia" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Contract addresses
$DAILY_LIMIT = "0xcFec1FedEb151CEb23c0E1062468Eff28c8C6195"
$PURCHASE_AGREEMENT = "0x855499Cf21CB94b9Ee3F1b2B7d60457572e7e6c3"
$FRAUD_DETECTION = "0x734038A097D7E34e74C6d4B38B99FfdD9d6fbb55"
$ZK_VERIFIER = "0x0368cFF5fEdf278915b6F25bea1622e9C76f4B3B"
$INVOICE_VERIFICATION = "0x980e46c1Ec1621a48c7F577e1c5C6A2DBB89CC58"
$HONK_VERIFIER = "0x9E7C8251F45C881D42957042224055d32445805C"
$YOUR_WALLET = "0x745ACf2267C21daef4A9A5719363d2ea0cD487e8"

Write-Host "📋 Deployed Contracts:" -ForegroundColor Yellow
Write-Host "=====================" -ForegroundColor Yellow

Write-Host "1. Daily Limit Manager:" -ForegroundColor Green
Write-Host "   → $DAILY_LIMIT"
Write-Host "   → Open: https://lisk-sepolia.blockscout.com/address/$DAILY_LIMIT"
Write-Host ""

Write-Host "2. Purchase Agreement Manager:" -ForegroundColor Green
Write-Host "   → $PURCHASE_AGREEMENT"
Write-Host "   → Open: https://lisk-sepolia.blockscout.com/address/$PURCHASE_AGREEMENT"
Write-Host ""

Write-Host "3. Invoice Verification:" -ForegroundColor Green
Write-Host "   → $INVOICE_VERIFICATION"
Write-Host "   → Open: https://lisk-sepolia.blockscout.com/address/$INVOICE_VERIFICATION"
Write-Host ""

Write-Host "4. Fraud Detection:" -ForegroundColor Green
Write-Host "   → $FRAUD_DETECTION"
Write-Host "   → Open: https://lisk-sepolia.blockscout.com/address/$FRAUD_DETECTION"
Write-Host ""

Write-Host "5. ZK Invoice Verifier:" -ForegroundColor Green
Write-Host "   → $ZK_VERIFIER"
Write-Host "   → Open: https://lisk-sepolia.blockscout.com/address/$ZK_VERIFIER"
Write-Host ""

Write-Host "6. HONK Verifier:" -ForegroundColor Green
Write-Host "   → $HONK_VERIFIER"
Write-Host "   → Open: https://lisk-sepolia.blockscout.com/address/$HONK_VERIFIER"
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""

Write-Host "🔐 To Find CFO/Owner Address:" -ForegroundColor Yellow
Write-Host "============================" -ForegroundColor Yellow
Write-Host "1. Click on Daily Limit Manager link above (or copy to browser)"
Write-Host "2. Go to 'Read Contract' tab"
Write-Host "3. Call 'cfoAddress()' function"
Write-Host "4. The returned address is the CFO wallet - copy it!"
Write-Host "5. Switch to it in MetaMask to proceed!"
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""

Write-Host "📝 Your Current Wallet:" -ForegroundColor Magenta
Write-Host "=====================" -ForegroundColor Magenta
Write-Host "   → $YOUR_WALLET" -ForegroundColor Red
Write-Host ""

Write-Host "❌ This wallet does NOT have CFO role" -ForegroundColor Red
Write-Host "✅ Switch to CFO wallet in MetaMask to proceed!" -ForegroundColor Green
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
Write-Host ""
Write-Host "📌 Quick Links:" -ForegroundColor Yellow
Write-Host "   BlockScout: https://lisk-sepolia.blockscout.com"
Write-Host "   Daily Limit Manager: https://lisk-sepolia.blockscout.com/address/$DAILY_LIMIT#read-contract"
Write-Host ""

# Optionally open in browser
$open = Read-Host "Open Daily Limit Manager in browser? (y/n)"
if ($open -eq "y" -or $open -eq "Y") {
    Start-Process "https://lisk-sepolia.blockscout.com/address/$DAILY_LIMIT#read-contract"
}
