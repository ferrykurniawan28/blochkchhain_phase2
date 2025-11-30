import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context";
import Navbar from "../components/common/Navbar";
import Card from "../components/common/Card";
import {
  Wallet,
  Link2,
  ShieldCheck,
  Briefcase,
  FileText,
  Store,
  ChevronRight,
  Loader2,
  CheckCircle2,
  LayoutDashboard,
  Key,
  ChevronDown,
} from "lucide-react";

const WalletConnection = () => {
  const { connectWallet, connectWithPrivateKey, isConnected, account, selectRole } = useWeb3();
  const [isConnecting, setIsConnecting] = useState(false);
  const [showRoleSelection, setShowRoleSelection] = useState(false);
  const [showDebugMode, setShowDebugMode] = useState(false);
  const [privateKeyInput, setPrivateKeyInput] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (isConnected && account) {
      setShowRoleSelection(true);
    }
  }, [isConnected, account]);

  const handleConnectMetaMask = async () => {
    setIsConnecting(true);
    const result = await connectWallet("metamask");
    setIsConnecting(false);

    if (result.success) {
      setShowRoleSelection(true);
    }
  };

  const handleConnectPrivateKey = async () => {
    if (!privateKeyInput.trim()) {
      alert("Please enter a private key");
      return;
    }

    setIsConnecting(true);
    const result = await connectWithPrivateKey(privateKeyInput);
    setIsConnecting(false);

    if (result.success) {
      setPrivateKeyInput("");
      setShowDebugMode(false);
      setShowRoleSelection(true);
    } else {
      alert("Error: " + result.error);
    }
  };

  const handleRoleSelect = (role) => {
    selectRole(role);

    // Logic routing tetap original
    if (role === "finance") {
      navigate("/finance/dashboard");
    } else if (role === "cfo") {
      navigate("/dashboard");
    } else if (role === "vendor") {
      navigate("/vendor/dashboard");
    } else {
      navigate("/");
    }
  };

  return (
    // Container utama menggunakan flex-col dan min-h-screen
    <div className="min-h-screen bg-[#0B0F19] flex flex-col font-sans text-slate-200">
      {/* Navbar tetap di atas */}
      <Navbar />

      {/* Area konten menggunakan flex-1 untuk mengisi sisa ruang, menjamin centering sempurna */}
      <div className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Dekorasi Background Halus */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

        <Card className="max-w-md w-full bg-slate-900/80 border border-slate-800/60 backdrop-blur-xl shadow-2xl shadow-black/50 rounded-2xl relative z-10">
          <div className="p-8">
            {!showRoleSelection ? (
              /* --- STATE 1: CONNECT WALLET --- */
              <>
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 shadow-inner mb-5 ring-1 ring-white/5">
                    <Wallet
                      className="w-8 h-8 text-cyan-400"
                      strokeWidth={1.5}
                    />
                  </div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">
                    Connect Wallet
                  </h2>
                  <p className="text-slate-400 text-sm mt-2">
                    Hubungkan wallet Anda untuk melanjutkan
                  </p>
                </div>

                <div className="space-y-3">
                  {/* MetaMask - Active */}
                  <button
                    onClick={handleConnectMetaMask}
                    disabled={isConnecting}
                    className="group w-full flex items-center gap-4 p-4 bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 hover:border-orange-500/50 rounded-xl transition-all duration-300"
                  >
                    <div className="w-12 h-12 flex items-center justify-center bg-orange-500/10 rounded-lg shrink-0 group-hover:scale-105 transition-transform duration-300">
                      {/* Logo Metamask Abstract (Fox Color) */}
                      <svg
                        viewBox="0 0 24 24"
                        className="w-7 h-7 text-orange-500 fill-current"
                      >
                        <path d="M21.5 7.5l-3-1.5L16 9l-3-6-3 6-2.5-3-3 1.5 1 6h15z" />
                      </svg>
                    </div>

                    <div className="flex-1 text-left">
                      <div className="font-semibold text-white flex items-center gap-2">
                        MetaMask
                        {isConnecting && (
                          <Loader2 className="w-4 h-4 animate-spin text-orange-400" />
                        )}
                      </div>
                      <div className="text-xs text-slate-400">
                        Popular web3 wallet
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-orange-400 transition-colors" />
                  </button>

                  {/* DEBUG MODE - Connect with Private Key */}
                  <div className="mt-6 pt-6 border-t border-slate-700/50">
                    <button
                      onClick={() => setShowDebugMode(!showDebugMode)}
                      className="w-full flex items-center gap-4 p-3 text-xs text-slate-400 hover:text-slate-300 transition-colors"
                    >
                      <Key className="w-4 h-4" />
                      <span>🔧 Debug Mode</span>
                      <ChevronDown
                        className={`w-4 h-4 ml-auto transition-transform ${
                          showDebugMode ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {showDebugMode && (
                      <div className="mt-3 p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-lg space-y-3">
                        <p className="text-xs text-yellow-600 font-medium">
                          ⚠️ Debug mode - Use only for testing
                        </p>
                        <input
                          type="password"
                          value={privateKeyInput}
                          onChange={(e) => setPrivateKeyInput(e.target.value)}
                          placeholder="Enter private key (0x...)"
                          className="w-full px-3 py-2 bg-slate-800/50 border border-slate-600/50 rounded-lg text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/20"
                        />
                        <button
                          onClick={handleConnectPrivateKey}
                          disabled={isConnecting || !privateKeyInput.trim()}
                          className="w-full px-3 py-2 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 rounded-lg text-xs font-medium text-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          {isConnecting ? "Connecting..." : "Connect with Private Key"}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* WalletConnect - Disabled */}
                  <button
                    disabled
                    className="w-full flex items-center gap-4 p-4 bg-transparent border border-slate-800 rounded-xl opacity-40 cursor-not-allowed mt-3"
                  >
                    <div className="w-12 h-12 flex items-center justify-center bg-blue-500/10 rounded-lg shrink-0">
                      <Link2 className="w-6 h-6 text-blue-400" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-medium text-slate-300">
                        WalletConnect
                      </div>
                      <div className="text-xs text-slate-500">Segera hadir</div>
                    </div>
                  </button>

                  {/* Coinbase - Disabled */}
                  <button
                    disabled
                    className="w-full flex items-center gap-4 p-4 bg-transparent border border-slate-800 rounded-xl opacity-40 cursor-not-allowed"
                  >
                    <div className="w-12 h-12 flex items-center justify-center bg-indigo-500/10 rounded-lg shrink-0">
                      <ShieldCheck className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-medium text-slate-300">
                        Coinbase Wallet
                      </div>
                      <div className="text-xs text-slate-500">Segera hadir</div>
                    </div>
                  </button>
                </div>
              </>
            ) : (
              /* --- STATE 2: SELECT ROLE --- */
              <>
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 mb-4 ring-1 ring-green-500/20 animate-fade-in">
                    <CheckCircle2 className="w-8 h-8 text-green-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    Wallet Terhubung
                  </h2>
                  <div className="flex justify-center mt-2">
                    <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-mono text-slate-400 border border-slate-700 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                      {account?.slice(0, 6)}...{account?.slice(-4)}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 text-center">
                    Pilih Akses Anda
                  </h3>

                  {/* Finance Team - Emerald Theme */}
                  <button
                    onClick={() => handleRoleSelect("finance")}
                    className="w-full p-4 bg-slate-800/40 border border-slate-700/50 rounded-xl hover:bg-slate-800 hover:border-emerald-500/50 hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.3)] transition-all duration-300 text-left group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex items-center justify-center bg-emerald-500/10 rounded-xl text-emerald-400 group-hover:scale-110 transition-transform duration-300">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                          Finance Team
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Manage agreements & invoices
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-emerald-400 transition-colors" />
                    </div>
                  </button>

                  {/* CFO - Violet Theme */}
                  <button
                    onClick={() => handleRoleSelect("cfo")}
                    className="w-full p-4 bg-slate-800/40 border border-slate-700/50 rounded-xl hover:bg-slate-800 hover:border-violet-500/50 hover:shadow-[0_0_20px_-5px_rgba(139,92,246,0.3)] transition-all duration-300 text-left group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex items-center justify-center bg-violet-500/10 rounded-xl text-violet-400 group-hover:scale-110 transition-transform duration-300">
                        <LayoutDashboard className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-white group-hover:text-violet-400 transition-colors">
                          Chief Financial Officer
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Dashboard & approvals
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-violet-400 transition-colors" />
                    </div>
                  </button>

                  {/* Vendor - Amber Theme */}
                  <button
                    onClick={() => handleRoleSelect("vendor")}
                    className="w-full p-4 bg-slate-800/40 border border-slate-700/50 rounded-xl hover:bg-slate-800 hover:border-amber-500/50 hover:shadow-[0_0_20px_-5px_rgba(245,158,11,0.3)] transition-all duration-300 text-left group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex items-center justify-center bg-amber-500/10 rounded-xl text-amber-400 group-hover:scale-110 transition-transform duration-300">
                        <Store className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-white group-hover:text-amber-400 transition-colors">
                          External Vendor
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Review purchase orders
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-amber-400 transition-colors" />
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default WalletConnection;
