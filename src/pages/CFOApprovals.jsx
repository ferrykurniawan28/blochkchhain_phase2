import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import Navbar from "../components/common/Navbar";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import { formatCurrency, formatDate } from "../utils/helpers";
import { apiService } from "../services/api"; // 🔥 IMPORT API

const CFOApprovals = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pageRef = useRef(null);
  
  // Default tab dari URL query param (misal dari dashboard klik 'review fraud')
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "agreements"); 
  const [modalState, setModalState] = useState({ open: false, type: null, item: null });
  const [approvalNote, setApprovalNote] = useState("");
  const [loading, setLoading] = useState(true);

  // REAL DATA STATES
  const [pendingAgreements, setPendingAgreements] = useState([]);
  const [invoicesOverLimit, setInvoicesOverLimit] = useState([]);
  const [fraudAlerts, setFraudAlerts] = useState([]); // Mock fraud for now

  // FETCH DATA
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiService.getApprovals('cfo');

      // 1. Map Pending Agreements
      const agreements = data.agreements.map(agr => ({
        id: agr.id,
        vendor: agr.vendor?.name,
        category: "General", 
        itemName: agr.title,
        pricePerUnit: Number(agr.total_value), // Tampilkan total value saja
        totalQuantity: 1, // Mock
        totalValue: Number(agr.total_value),
        contractPeriod: { start: agr.start_date, end: agr.end_date },
        paymentTerms: agr.payment_terms,
        createdBy: "Finance Team",
        createdAt: agr.created_at,
        vendorApprovedAt: agr.updated_at,
        type: 'agreement' // Marker untuk API Action
      }));
      setPendingAgreements(agreements);

      // 2. Map Pending Invoices (Over Limit)
      const invoices = data.invoices.map(inv => ({
        id: inv.id,
        agreementId: "AGR-LINKED",
        vendor: inv.vendor_name,
        category: inv.category?.name || "General",
        itemName: inv.items && inv.items.length > 0 ? inv.items[0].description : "Mixed Items",
        amount: Number(inv.total_amount),
        quantity: inv.items ? inv.items.reduce((s, i) => s + i.quantity, 0) : 1,
        date: inv.receipt_date,
        dailyLimit: 50000000, // Hardcode limit visual
        todaySpending: 0,
        totalAfter: Number(inv.total_amount),
        submittedBy: "Finance Team",
        reason: "Exceeds daily limit threshold",
        type: 'invoice' // Marker
      }));
      setInvoicesOverLimit(invoices);

      // 3. Fraud Alerts (Kita ambil dari invoice yang sama tapi kita bedakan visualnya di tab fraud)
      // Di real app, ini logika AI terpisah. Sekarang kita pakai data invoice pending sbg dummy fraud.
      setFraudAlerts(invoices.map(inv => ({
        ...inv,
        fraudType: "Limit Violation",
        expectedPrice: 0,
        submittedPrice: inv.amount,
        difference: 0,
        differencePercent: 0,
        status: "unreviewed",
        timestamp: inv.date
      })));

    } catch (error) {
      console.error("Gagal load approvals:", error);
    } finally {
      setLoading(false);
    }
  };

  // GSAP Animations
  useEffect(() => {
    if (loading) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".page-header", { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" });
      gsap.fromTo(".tab-item", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "power3.out" });
      gsap.fromTo(".approval-item", { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: "power2.out" });
    }, pageRef);
    return () => ctx.revert();
  }, [activeTab, loading]);

  const handleApprove = (item, type) => {
    setModalState({ open: true, type: 'approve', item: { ...item, approvalType: type } });
    setApprovalNote("");
  };

  const handleReject = (item, type) => {
    setModalState({ open: true, type: 'reject', item: { ...item, approvalType: type } });
    setApprovalNote("");
  };

  // 🔥 ACTION KE BACKEND
  const confirmAction = async () => {
    try {
        await apiService.submitAction({
            id: modalState.item.id,
            type: modalState.item.type, // 'agreement' or 'invoice'
            action: modalState.type,    // 'approve' or 'reject'
            note: approvalNote,
            userId: "cfo-user-id-123",   // Hardcode CFO ID
            role : "cfo"
        });

        alert(`${modalState.type === 'approve' ? 'Approved' : 'Rejected'} successfully!`);
        setModalState({ open: false, type: null, item: null });
        
        // Refresh Data
        loadData();

    } catch (error) {
        alert("Action failed: " + error.message);
    }
  };

  const TabButton = ({ id, label, count, icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`tab-item px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-3 ${
        activeTab === id
          ? "bg-slate-800 text-white shadow-lg"
          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
      }`}
    >
      <span className="text-xl">{icon}</span>
      <span>{label}</span>
      {count > 0 && (
        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
          activeTab === id ? "bg-cyan-500 text-black" : "bg-slate-700 text-slate-300"
        }`}>
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-200 font-sans selection:bg-cyan-500/30" ref={pageRef}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
        {/* Header */}
        <div className="page-header mb-10 border-b border-white/5 pb-6">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-white/10 flex items-center justify-center">
              <span className="text-3xl">👨‍💼</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">CFO Approval Center</h1>
              <p className="text-slate-400">Review and approve pending agreements, invoices, and fraud alerts</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-4 mb-8">
          <TabButton id="agreements" label="Pending Agreements" count={pendingAgreements.length} icon="📋" />
          <TabButton id="invoices" label="Invoices Over Limit" count={invoicesOverLimit.length} icon="💰" />
          <TabButton id="fraud" label="Fraud Alerts" count={fraudAlerts.length} icon="🚨" />
        </div>

        {/* TAB 1: Pending Agreements */}
        {activeTab === "agreements" && (
          <div className="space-y-4">
            {pendingAgreements.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="text-5xl mb-4 opacity-20">✅</div>
                <h3 className="text-white font-bold text-lg mb-2">No Pending Agreements</h3>
                <p className="text-slate-400">All agreements have been reviewed.</p>
              </Card>
            ) : (
              pendingAgreements.map((agreement) => (
                <Card key={agreement.id} className="approval-item p-6 hover:border-cyan-500/30 transition-all">
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <h3 className="text-xl font-bold text-white">{agreement.itemName}</h3>
                        <Badge variant="warning" size="sm">Awaiting Approval</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div><span className="text-slate-500">Agreement ID:</span><span className="text-white font-mono ml-2">{agreement.id}</span></div>
                        <div><span className="text-slate-500">Vendor:</span><span className="text-white ml-2">{agreement.vendor}</span></div>
                        <div><span className="text-slate-500">Category:</span><span className="text-white ml-2">{agreement.category}</span></div>
                        <div><span className="text-slate-500">Created By:</span><span className="text-white ml-2">{agreement.createdBy}</span></div>
                      </div>
                      <div className="bg-slate-800/30 rounded-lg p-4 space-y-2 text-sm">
                        <div className="flex justify-between border-t border-white/10 pt-2">
                          <span className="text-cyan-400 font-bold">Total Value:</span>
                          <span className="text-cyan-400 font-mono font-bold text-lg">{formatCurrency(agreement.totalValue)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/5 pt-4 lg:pt-0 lg:pl-6 lg:w-64">
                      <div className="space-y-3">
                        <Button variant="primary" className="w-full bg-emerald-500 hover:bg-emerald-400" onClick={() => handleApprove(agreement, 'agreement')}>✓ Approve Agreement</Button>
                        <Button variant="secondary" className="w-full" onClick={() => navigate(`/agreements`)}>View Full Details</Button>
                        <Button variant="ghost" className="w-full text-red-400 hover:bg-red-500/10" onClick={() => handleReject(agreement, 'agreement')}>✕ Reject</Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* TAB 2: Invoices Over Limit */}
        {activeTab === "invoices" && (
          <div className="space-y-4">
            {invoicesOverLimit.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="text-5xl mb-4 opacity-20">✅</div>
                <h3 className="text-white font-bold text-lg mb-2">No Invoices Over Limit</h3>
                <p className="text-slate-400">All invoices are within daily limits.</p>
              </Card>
            ) : (
              invoicesOverLimit.map((invoice) => (
                <Card key={invoice.id} className="approval-item p-6 border-amber-500/20 hover:border-amber-500/40 transition-all">
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <h3 className="text-xl font-bold text-white">{invoice.itemName}</h3>
                        <Badge variant="warning" size="sm">Over Limit</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div><span className="text-slate-500">Invoice ID:</span><span className="text-white font-mono ml-2">{invoice.id}</span></div>
                        <div><span className="text-slate-500">Vendor:</span><span className="text-white ml-2">{invoice.vendor}</span></div>
                        <div><span className="text-slate-500">Date:</span><span className="text-white ml-2">{formatDate(invoice.date)}</span></div>
                      </div>
                      <div className="bg-amber-900/10 border border-amber-500/20 rounded-lg p-4 space-y-2 text-sm">
                        <div className="flex justify-between"><span className="text-slate-400">Daily Limit:</span><span className="text-white font-mono">{formatCurrency(invoice.dailyLimit)}</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">This Invoice:</span><span className="text-amber-400 font-mono font-bold">{formatCurrency(invoice.amount)}</span></div>
                        <div className="text-xs text-amber-300 bg-amber-500/10 px-2 py-1 rounded">⚠️ This transaction exceeds typical daily spending patterns.</div>
                      </div>
                    </div>
                    <div className="flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/5 pt-4 lg:pt-0 lg:pl-6 lg:w-64">
                      <div className="space-y-3">
                        <Button variant="primary" className="w-full bg-emerald-500 hover:bg-emerald-400" onClick={() => handleApprove(invoice, 'invoice')}>✓ Approve Invoice</Button>
                        <Button variant="ghost" className="w-full text-red-400 hover:bg-red-500/10" onClick={() => handleReject(invoice, 'invoice')}>✕ Reject</Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* TAB 3: Fraud Alerts (Sama logicnya dgn invoices dulu) */}
        {activeTab === "fraud" && (
          <div className="space-y-4">
             {fraudAlerts.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="text-5xl mb-4 opacity-20">🛡️</div>
                <h3 className="text-white font-bold text-lg mb-2">No Fraud Alerts</h3>
                <p className="text-slate-400">System is clean.</p>
              </Card>
            ) : (
                invoicesOverLimit.map((invoice) => ( // Pakai data invoice over limit sbg simulasi fraud
                    <Card key={invoice.id} className="approval-item p-6 border-red-500/30 hover:border-red-500/50 transition-all bg-red-900/5">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 text-xl">🚨</div>
                            <div>
                                <h3 className="text-xl font-bold text-red-400">Potential Fraud</h3>
                                <p className="text-sm text-slate-400">Anomaly Detected</p>
                            </div>
                        </div>
                        <div className="bg-red-900/10 border border-red-500/20 rounded-lg p-4 text-sm text-white mb-4">
                            Transaction {invoice.id} flagged for abnormal amount: {formatCurrency(invoice.amount)}
                        </div>
                        <div className="flex gap-2">
                            <Button variant="secondary" className="w-full" onClick={() => navigate(`/receipt/${invoice.id}`)}>Inspect Details</Button>
                            <Button variant="ghost" className="w-full text-red-400" onClick={() => handleReject(invoice, 'invoice')}>Reject & Flag</Button>
                        </div>
                    </Card>
                ))
            )}
          </div>
        )}
      </div>

      {/* Approval/Reject Modal */}
      {modalState.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4">
              {modalState.type === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </h3>
            <p className="text-slate-400 mb-6">
              Are you sure you want to {modalState.type} this {modalState.item?.approvalType}?
              <br />
              <span className="text-white font-mono text-sm">{modalState.item?.id}</span>
            </p>

            <div className="mb-6">
                <label className="block text-sm text-slate-400 mb-2">Note (Optional)</label>
                <textarea 
                    className="w-full bg-slate-900/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-cyan-500/50 outline-none" 
                    rows="3"
                    value={approvalNote}
                    onChange={(e) => setApprovalNote(e.target.value)}
                    placeholder="Add comments..."
                />
            </div>

            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => setModalState({ open: false, type: null, item: null })}>Cancel</Button>
              <Button variant={modalState.type === 'approve' ? 'primary' : 'secondary'} className={`flex-1 ${modalState.type === 'approve' ? 'bg-emerald-500 hover:bg-emerald-400' : 'bg-red-500 hover:bg-red-400 text-white'}`} onClick={confirmAction}>
                {modalState.type === 'approve' ? '✓ Confirm' : '✕ Reject'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CFOApprovals;