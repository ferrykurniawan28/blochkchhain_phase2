// src/pages/DebugInfo.jsx
import React from "react";
import { useWeb3 } from "../context/Web3Context";
import { CONTRACT_ADDRESSES } from "../utils/constants";
import Card from "../components/common/Card";

const DebugInfo = () => {
  const { account, isConnected, chainId, contracts } = useWeb3();

  return (
    <div className="min-h-screen bg-slate-900 p-8 pt-32">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-6">🔧 Debug Information</h1>

        {/* Connection Status */}
        <Card className="mb-6 bg-slate-800 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Connection Status</h2>
          <div className="space-y-2 font-mono text-sm">
            <p>
              <span className="text-slate-400">Connected:</span>{" "}
              <span className={isConnected ? "text-green-400" : "text-red-400"}>
                {isConnected ? "✓ Yes" : "✗ No"}
              </span>
            </p>
            <p>
              <span className="text-slate-400">Account:</span>{" "}
              <span className="text-cyan-400">{account || "None"}</span>
            </p>
            <p>
              <span className="text-slate-400">Chain ID:</span>{" "}
              <span className="text-cyan-400">{chainId || "None"}</span>
            </p>
          </div>
        </Card>

        {/* Contract Addresses */}
        <Card className="mb-6 bg-slate-800 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Contract Addresses</h2>
          <div className="space-y-3 font-mono text-sm">
            {Object.entries(CONTRACT_ADDRESSES).map(([name, address]) => (
              <div key={name} className="flex items-center justify-between p-2 bg-slate-700/50 rounded">
                <span className="text-slate-300">{name}:</span>
                <span
                  className={
                    address.startsWith("0xYour")
                      ? "text-red-400"
                      : address.length === 42
                      ? "text-green-400"
                      : "text-yellow-400"
                  }
                >
                  {address}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Contract Initialization Status */}
        <Card className="mb-6 bg-slate-800 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Contract Initialization Status</h2>
          <div className="space-y-3">
            {[
              { name: "Daily Limit Manager", key: "dailyLimitManager" },
              { name: "Purchase Agreement Manager", key: "purchaseAgreementManager" },
              { name: "Invoice Verification", key: "invoiceVerification" },
              { name: "Fraud Detection", key: "fraudDetection" },
              { name: "ZK Verifier", key: "zkVerifier" },
              { name: "Simple Receipt Images", key: "simpleReceiptImages" },
            ].map(({ name, key }) => (
              <div
                key={key}
                className="flex items-center justify-between p-2 bg-slate-700/50 rounded font-mono text-sm"
              >
                <span className="text-slate-300">{name}:</span>
                <span className={contracts[key] ? "text-green-400" : "text-red-400"}>
                  {contracts[key] ? "✓ Initialized" : "✗ Not Initialized"}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Instructions */}
        <Card className="bg-slate-800 p-6 border-l-4 border-yellow-500">
          <h2 className="text-xl font-bold text-white mb-4">⚠️ Setup Instructions</h2>
          <div className="space-y-3 text-slate-300">
            <p>
              <strong className="text-yellow-400">1. Update Contract Addresses</strong>
              <br />
              Edit <code className="bg-slate-900 px-2 py-1 rounded text-cyan-400">src/utils/constants.js</code> and
              replace placeholder addresses with your deployed contract addresses:
              <pre className="bg-slate-900 p-3 rounded mt-2 text-cyan-400 overflow-x-auto">
{`export const CONTRACT_ADDRESSES = {
  DAILY_LIMIT_MANAGER: "0x...",
  PURCHASE_AGREEMENT_MANAGER: "0x...",
  FRAUD_DETECTION: "0x...",
  ZK_INVOICE_VERIFIER: "0x...",
  INVOICE_VERIFICATION: "0x...",
  SIMPLE_RECEIPT_IMAGES: "0x...",
  HONK_VERIFIER: "0x...",
};`}
              </pre>
            </p>
            <p>
              <strong className="text-yellow-400">2. Verify Network</strong>
              <br />
              Make sure you're connected to <code className="bg-slate-900 px-2 py-1 rounded text-cyan-400">Lisk Sepolia (Chain ID: 4202)</code>
            </p>
            <p>
              <strong className="text-yellow-400">3. Check Console</strong>
              <br />
              Open browser DevTools (F12) and check the console for detailed error messages
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DebugInfo;
