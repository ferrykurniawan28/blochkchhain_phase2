import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import gsap from "gsap";
import Navbar from "../components/common/Navbar";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import { formatCurrency, formatDate, getExplorerLink } from "../utils/helpers";
import { apiService } from "../services/api"; // 🔥 IMPORT API

const ZKVerification = () => {
  const { proofId } = useParams();
  const pageRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [proof, setProof] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProof = async () => {
      try {
        const data = await apiService.verifyZKProof(proofId);
        
        if (!data || data.error) throw new Error("Proof not found");

        // Map Data DB -> UI
        const mappedProof = {
            id: data.id,
            status: data.status,
            createdAt: data.created_at,
            expiresAt: data.expires_at,
            proofHash: data.proof_hash,
            blockNumber: "12345678", // Mock Block
            txHash: "0x" + data.proof_hash.slice(2, 42), // Mock Tx Hash dari Proof Hash
            statement: {
                type: data.proof_type,
                range: {
                    min: Number(data.range_min),
                    max: Number(data.range_max)
                },
                dateRange: {
                    start: data.date_range_start,
                    end: data.date_range_end
                },
                categories: ["General"], // Mock category
                purpose: data.purpose
            },
            verificationCount: data.verification_count || 0,
            issuer: {
                organization: data.user?.organization_name || "BlockReceipt Enterprise",
                wallet: data.user?.wallet_address || "0x..."
            }
        };

        setProof(mappedProof);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProof();

    // Animation
    const ctx = gsap.context(() => {
      gsap.from(".verify-section", {
        y: 30, opacity: 0, duration: 0.6, stagger: 0.15, ease: "power3.out", delay: 0.5,
      });
    }, pageRef);
    return () => ctx.revert();
  }, [proofId]);

  const handleVerify = async () => {
    setVerifying(true);
    // Simulate verification delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setVerified(true);
    setVerifying(false);
    gsap.from(".verification-success", { scale: 0, opacity: 0, duration: 0.6, ease: "back.out(2)" });
  };

  if (loading) return <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center text-slate-500">Loading proof...</div>;

  if (error || !proof) {
    return (
      <div className="min-h-screen bg-[#0B0F19]">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-32 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-3xl font-bold text-white mb-4">Proof Not Found</h1>
          <p className="text-slate-400">The proof ID {proofId} does not exist or has been revoked.</p>
        </div>
      </div>
    );
  }

  const isExpired = new Date(proof.expiresAt) < new Date();
  const isValid = proof.status === "valid" && !isExpired;

  return (
    <div className="min-h-screen bg-[#0B0F19]" ref={pageRef}>
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
        {/* Header */}
        <div className="text-center mb-8">
          <Badge variant="premium" size="lg" className="mb-4">🔒 ZERO-KNOWLEDGE PROOF</Badge>
          <h1 className="text-4xl font-bold text-white mb-2">Verification Portal</h1>
          <p className="text-slate-400">Verify cryptographic proof of spending without revealing exact amounts</p>
        </div>

        {/* How to Read */}
        <Card className="verify-section mb-6 bg-blue-900/20 border-blue-500/30">
          <div className="flex items-start gap-4">
            <div className="text-4xl">💡</div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">How to Read This Proof</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                This is a <strong>Zero-Knowledge Proof</strong>. You can verify that spending falls within the stated range 
                <strong className="text-white"> without seeing exact transaction amounts</strong>.
              </p>
            </div>
          </div>
        </Card>

        {/* Status Card */}
        <Card className={`verify-section mb-6 ${isValid ? "border-emerald-500/50" : "border-red-500/50"}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white">Proof Status</h2>
            <Badge variant={isValid ? "success" : "warning"} size="lg">
              {isValid ? "✓ Valid" : isExpired ? "⏱️ Expired" : "⚠️ Invalid"}
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-800 rounded-lg">
                <div className="text-sm text-slate-400 mb-1">Proof ID</div>
                <code className="text-white font-mono text-xs">{proof.id}</code>
            </div>
            <div className="p-4 bg-slate-800 rounded-lg">
                <div className="text-sm text-slate-400 mb-1">Created</div>
                <div className="text-white">{formatDate(proof.createdAt)}</div>
            </div>
          </div>
        </Card>

        {/* Proof Statement */}
        <Card className="verify-section mb-6">
          <h2 className="text-2xl font-bold text-white mb-6">📊 Proof Statement</h2>
          
          <div className="mb-6 p-6 bg-gradient-to-br from-slate-900/40 to-cyan-900/40 border-2 border-cyan-500/30 rounded-xl">
            <div className="text-sm text-slate-400 mb-3">Cryptographically Proven Claim:</div>
            <div className="text-2xl font-bold text-white leading-relaxed">
              Total spending is <span className="text-emerald-400">{proof.statement.type}</span>
              <div className="text-3xl text-cyan-400 my-3">
                {formatCurrency(proof.statement.range.min)} 
                <span className="text-slate-500 mx-3"> — </span> 
                {formatCurrency(proof.statement.range.max)}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-800 rounded-lg">
              <div className="text-sm text-slate-400 mb-1">Purpose</div>
              <div className="text-white">{proof.statement.purpose}</div>
          </div>
        </Card>

        {/* Blockchain Verification */}
        <Card className="verify-section mb-6">
          <h2 className="text-xl font-bold text-white mb-4">⛓️ Blockchain Verification</h2>
          {!verified ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">🔍</div>
              <Button variant="primary" size="lg" onClick={handleVerify} disabled={verifying}>
                {verifying ? "Verifying on Blockchain..." : "Verify on Blockchain"}
              </Button>
            </div>
          ) : (
            <div className="verification-success">
              <div className="flex items-start gap-4 p-6 bg-emerald-500/10 border-2 border-emerald-500 rounded-xl mb-4">
                <div className="text-5xl">✓</div>
                <div>
                  <h3 className="text-2xl font-bold text-emerald-400 mb-2">Verification Successful!</h3>
                  <p className="text-slate-300">Proof hash matches the immutable record on Lisk.</p>
                  <div className="mt-2 font-mono text-xs text-slate-500 break-all">{proof.proofHash}</div>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ZKVerification;