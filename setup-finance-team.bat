@echo off
REM Setup Finance Team Member Script
REM This script adds your wallet as a finance team member on the smart contracts

echo.
echo =====================================
echo Setup Finance Team Member
echo =====================================
echo.

REM Check if .env exists
if not exist ".env" (
    echo ERROR: .env file not found!
    echo.
    echo You need to create a .env file first with:
    echo   PRIVATE_KEY=0x...your_cfo_private_key...
    echo.
    pause
    exit /b 1
)

REM Check if setup-finance-team.js exists
if not exist "setup-finance-team.js" (
    echo ERROR: setup-finance-team.js not found!
    pause
    exit /b 1
)

REM Install dotenv if not already installed
echo Installing dependencies...
call npm install dotenv

REM Run the setup script
echo.
echo Running setup script...
echo.

node setup-finance-team.js

if %ERRORLEVEL% EQU 0 (
    echo.
    echo =====================================
    echo SUCCESS!
    echo =====================================
    echo.
    echo Your wallet has been added to finance team.
    echo.
    echo Next steps:
    echo 1. Open http://localhost:3000/test/contracts
    echo 2. Try creating an agreement
    echo 3. Or submit an invoice
    echo.
    echo Should work now!
    echo.
    pause
) else (
    echo.
    echo =====================================
    echo FAILED!
    echo =====================================
    echo.
    echo Check the error message above.
    echo.
    echo Common issues:
    echo - PRIVATE_KEY in .env is wrong
    echo - Network is not Lisk Sepolia (check RPC)
    echo - Wallet doesn't have enough ETH for gas
    echo.
    pause
)
