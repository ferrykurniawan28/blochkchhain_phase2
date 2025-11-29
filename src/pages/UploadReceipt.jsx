import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { GoogleGenerativeAI } from "@google/generative-ai";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { apiService } from "../services/api";
import { useNotify } from "../context/NotificationSystem"; // <-- TAMBAHKAN INI

// 🔑 CONFIGURATION
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL_NAME = "gemini-2.5-flash";

const formatThousand = (num) => {
  if (!num) return "";
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const parseNumber = (str) => {
  if (!str) return 0;
  return Number(str.toString().replace(/\./g, ""));
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = (error) => reject(error);
  });
};

const UploadReceipt = () => {
  const navigate = useNavigate(); // Deklarasi Navigate
  const notify = useNotify()
  const containerRef = useRef();
  const warningRef = useRef();
  const extractionRef = useRef();

  // DATA REAL
  const [agreements, setAgreements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [dailyLimits, setDailyLimits] = useState({}); // 🔥 STATE BARU UNTUK LIMIT

  // State Standar
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState("");
  const [scanError, setScanError] = useState(null);

  // Extracted data from AI
  const [extractedData, setExtractedData] = useState(null);
  const [isInvoiceUploaded, setIsInvoiceUploaded] = useState(false);

  // Agreement Selection
  const [selectedAgreement, setSelectedAgreement] = useState("");
  const [agreementData, setAgreementData] = useState(null);

  // Validation
  const [aiConfidence, setAiConfidence] = useState({
    score: 1.0,
    reason: null,
  });
  const [validationResults, setValidationResults] = useState(null);
  const [isManuallyVerified, setIsManuallyVerified] = useState(false);

  const [formData, setFormData] = useState({
    vendor: "",
    invoiceNumber: "",
    date: new Date().toISOString().split("T")[0],
    category: "",
    items: [{ id: 1, description: "", quantity: 1, unitPrice: 0, total: 0 }],
    taxAmount: 0,
    extractedTotal: 0,
  });

  // FETCH DATA
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 🔥 AMBIL LIMIT JUGA
        const [agreementsData, categoriesData, limitsData] = await Promise.all([
          apiService.getAgreements(),
          apiService.getCategories(),
          apiService.getDailyLimits()
        ]);
        
        // Map Limit Backend -> Object { "Nama Kategori": Jumlah Limit }
        const limitMap = {};
        limitsData.forEach(limit => {
            if (limit.category && limit.category.name) {
                limitMap[limit.category.name] = Number(limit.limit_amount);
            }
        });
        setDailyLimits(limitMap); // Simpan ke state
        setCategories(categoriesData);

        const formattedAgreements = agreementsData.map(agr => {
            const catName = agr.category?.name || "General";
            const mainItem = agr.items && agr.items.length > 0 ? agr.items[0] : null;

            return {
                id: agr.id,
                vendor: agr.vendor.name,
                category: catName,
                itemName: mainItem ? mainItem.item_name : "General Contract",
                pricePerUnit: mainItem ? Number(mainItem.unit_price) : 0,
                totalValue: Number(agr.total_value),
                totalQuantity: mainItem ? mainItem.quantity : 0,
                usedQuantity: 0,
                remainingQty: mainItem ? mainItem.quantity : 0,
                contractPeriod: { 
                    start: agr.start_date.split('T')[0], 
                    end: agr.end_date.split('T')[0] 
                },
                status: agr.status
            };
        });

        setAgreements(formattedAgreements);
      } catch (error) {
        console.error("Gagal mengambil data:", error);
      }
    };
    fetchData();
  }, []);

  // GSAP Animations
  useGSAP(() => {
      gsap.fromTo(".fade-in-entry", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" });
  }, { scope: containerRef });

  useGSAP(() => {
    if (extractedData && extractionRef.current) {
      gsap.fromTo(extractionRef.current, { height: 0, opacity: 0, marginTop: 0 }, { height: "auto", opacity: 1, marginTop: 16, duration: 0.6, ease: "back.out(1.4)" });
    }
  }, [extractedData]);

  const handleAgreementSelect = (agreementId) => {
    const agreement = agreements.find((a) => a.id === agreementId);
    if (!agreement) return;

    setAgreementData(agreement);
    setValidationResults(null);
    setExtractedData(null);
    setIsInvoiceUploaded(false);
    setPreview(null);
    setFile(null);
    setFormData({
      vendor: "",
      invoiceNumber: "",
      date: new Date().toISOString().split("T")[0],
      category: "",
      items: [{ id: 1, description: "", quantity: 1, unitPrice: 0, total: 0 }],
      taxAmount: 0,
      extractedTotal: 0,
    });
  };

  const calculateSubtotal = () => formData.items.reduce((acc, item) => acc + item.total, 0);
  const calculateGrandTotal = () => calculateSubtotal() + Number(formData.taxAmount);

  // Smart Contract Validation Logic
  const performValidation = () => {
    if (!agreementData || !formData) {
      setValidationResults(null);
      return;
    }

    const results = {
      priceMatch: { valid: true, message: "" },
      qtyAvailable: { valid: true, message: "" },
      contractValid: { valid: true, message: "" },
      dailyLimit: { valid: true, message: "", needsCFO: false },
    };

    // Check 1: Price Match (TOTAL vs TOTAL)
    const invoiceTotal = calculateGrandTotal();
    const agreementTotal = agreementData.totalValue;

    if (Math.abs(invoiceTotal - agreementTotal) > 5000) {
      results.priceMatch = {
        valid: false,
        message: `Price mismatch! Agreement Total: ${formatCurrency(agreementTotal)}, Invoice Total: ${formatCurrency(invoiceTotal)}`,
      };
    } else {
        results.priceMatch = {
            valid: true,
            message: "✅ Price Match Verified (Total Amount)"
        };
    }

    // Check 2: Quantity Available
    const requestedQty = formData.items.reduce((acc, i) => acc + i.quantity, 0);
    if (requestedQty > agreementData.remainingQty) {
      results.qtyAvailable = {
        valid: false,
        message: `Insufficient quantity! Remaining: ${agreementData.remainingQty}, Requested: ${requestedQty}`,
      };
    }

    // Check 3: Contract Period
    const invoiceDate = new Date(formData.date);
    const startDate = new Date(agreementData.contractPeriod.start);
    const endDate = new Date(agreementData.contractPeriod.end);
    
    invoiceDate.setHours(0,0,0,0);
    startDate.setHours(0,0,0,0);
    endDate.setHours(23,59,59,999);

    if (invoiceDate < startDate || invoiceDate > endDate) {
      results.contractValid = {
        valid: false,
        message: `Invoice date (${formData.date}) is outside contract period.`,
      };
    }

    // --- LOGIC BARU (CFO TRIGGER) ---
    // Check 4: Daily Limit & Price Mismatch Override
    // 🔥 AMBIL DARI STATE dailyLimits (Dynamic)
    const categoryLimit = dailyLimits[agreementData.category] || 50000000; // Fallback 50jt
    const currentTotal = formData.items.reduce((acc, i) => acc + i.total, 0) + Number(formData.taxAmount);
    
    const isOverLimit = currentTotal > categoryLimit;
    const isPriceMismatch = !results.priceMatch.valid; // Kita cek hasil Check 1

    // Kalo Over Limit ATAU Harga Beda -> Panggil CFO
    if (isOverLimit || isPriceMismatch) {
      results.dailyLimit = {
        valid: true, // Kita anggap "Valid" supaya tombol nyala
        needsCFO: true, // Tapi tandai butuh CFO
        message: isPriceMismatch 
          ? "⚠️ Flagged for CFO: Price mismatch detected" 
          : `Exceeds daily limit! Total: ${formatCurrency(currentTotal)} > Limit: ${formatCurrency(categoryLimit)}`,
      };
    }

    setValidationResults(results);
  };

  // VALIDASI JALAN SETIAP KALI FORM DATA BERUBAH
  useEffect(() => {
    if (isInvoiceUploaded && agreementData) {
      performValidation();
    }
  }, [formData, agreementData, isInvoiceUploaded]);

  // AI SCANNING
  const scanReceiptWithAI = async (imageFile) => {
    setIsScanning(true);
    setScanStatus("🔒 Securing Connection...");
    setScanError(null);
    setExtractedData(null);
    setValidationResults(null);
    setIsManuallyVerified(false);

    try {
      // MOCK MODE JIKA API KEY KOSONG/ERROR
      if (!API_KEY) throw new Error("API Key Missing");

      setScanStatus("🤖 Gemini AI Analyzing...");
      const genAI = new GoogleGenerativeAI(API_KEY);
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });

      const base64Data = await fileToBase64(imageFile);
      const imagePart = { inlineData: { data: base64Data, mimeType: imageFile.type } };

      const prompt = `Extract invoice data to JSON: {"vendor": "str", "invoiceNumber": "str", "date": "YYYY-MM-DD", "items": [{"description": "str", "quantity": number, "unitPrice": number}], "taxAmount": number}`;

      const result = await model.generateContent([prompt, imagePart]);
      const text = result.response.text().replace(/```json\n?|\n?```/g, "").trim();
      const data = JSON.parse(text);

      setScanStatus("✅ Extraction Complete!");

      const mappedItems = data.items.map((item, idx) => ({
        id: Date.now() + idx,
        description: item.description || "Item",
        quantity: Number(item.quantity) || 1,
        unitPrice: Number(item.unitPrice) || 0,
        total: (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0),
      }));

      const totalCalculated = mappedItems.reduce((sum, i) => sum + i.total, 0);

      const extractedInfo = {
        vendor: data.vendor,
        invoiceNumber: data.invoiceNumber || "",
        date: data.date || new Date().toISOString().split("T")[0],
        items: mappedItems,
        taxAmount: Number(data.taxAmount) || 0,
        extractedTotal: totalCalculated,
        confidenceScore: 0.9,
      };

      setExtractedData(extractedInfo);
      
      setFormData({
        vendor: extractedInfo.vendor,
        invoiceNumber: extractedInfo.invoiceNumber,
        date: extractedInfo.date,
        category: agreementData?.category || "",
        items: mappedItems,
        taxAmount: extractedInfo.taxAmount,
        extractedTotal: totalCalculated,
      });

      setIsInvoiceUploaded(true);
    } catch (error) {
      console.log("Using Mock Data due to AI Error:", error);
      // MOCK FALLBACK
      const mockResult = {
        vendor: "MOCK VENDOR PT",
        invoiceNumber: "INV-MOCK-001",
        date: new Date().toISOString().split("T")[0],
        items: [{ id: Date.now(), description: "Item Jasa", quantity: 1, unitPrice: 100000, total: 100000 }],
        taxAmount: 0,
        extractedTotal: 100000,
        confidenceScore: 1.0
      };
      setExtractedData(mockResult);
      setFormData({ ...mockResult, category: agreementData?.category || "" });
      setIsInvoiceUploaded(true);
    } finally {
        setIsScanning(false);
    }
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedAgreement) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      scanReceiptWithAI(selectedFile);
    }
  };

  // FORM HANDLERS
  const handleItemChange = (id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id === id) {
          let cleanValue = value;
          if (field === "quantity" || field === "unitPrice") {
            cleanValue = parseNumber(value);
          }
          const updated = { ...item, [field]: cleanValue };
          if (field === "quantity" || field === "unitPrice") {
            updated.total = Number(updated.quantity) * Number(updated.unitPrice);
          }
          return updated;
        }
        return item;
      }),
    }));
  };

  const handleDateChange = (e) => {
    setFormData(prev => ({ ...prev, date: e.target.value }));
  };

  // Logic Tombol & Disable
  const isLowConfidence = aiConfidence.score < 0.7;
  const hasValidationErrors = validationResults &&
    (!validationResults.qtyAvailable.valid || 
     !validationResults.contractValid.valid);

  const isSubmitDisabled =
    !selectedAgreement ||
    !isInvoiceUploaded ||
    hasValidationErrors;

  const handleSubmit = async () => {
    // Tentukan status
    const status = validationResults?.dailyLimit.needsCFO ? 'needs_cfo' : 'verified';
    
    const payload = {
      vendorName: formData.vendor,
      invoiceNumber: formData.invoiceNumber,
      date: formData.date,
      totalAmount: calculateGrandTotal(),
      taxAmount: formData.taxAmount,
      items: formData.items,
      agreementId: selectedAgreement, 
      userId: "9b4a727a-31ec-488a-9b5f-3a9c5a04fa22", 
      status: status
    };

    try {
      const result = await apiService.submitReceipt(payload);

      if (status === 'verified') {
        // Notifikasi Sukses
        notify.success(
            "Auto-Approved & Minted",
            `Receipt ID ${result.data.id} has been recorded on the blockchain.`,
        );
      } else {
        // Notifikasi Warning (CFO)
        notify.warning(
            "Sent for CFO Review",
            `Invoice ID ${result.data.id} exceeds limit and requires approval.`,
            { 
                label: "Go to Approvals",
                onClick: () => navigate("/approvals")
            }
        );
      }

      // Redirect ke Dashboard SETELAH notifikasi muncul
      navigate("/dashboard"); 

    } catch (error) {
      notify.error("Submission Failed", `Gagal menyimpan data: ${error.message}`);
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-[#050A14] text-slate-300 p-6 md:p-12 selection:bg-cyan-500/30">
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-900/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-10 flex items-center gap-4 fade-in-entry">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-white/10 flex items-center justify-center backdrop-blur-md">
            <span className="text-cyan-400 font-bold text-xl">⚡</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Submit Invoice</h1>
            <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">AI-Powered Verification</p>
          </div>
        </div>

        {/* Step 1: Agreement Selection */}
        <div className="fade-in-entry mb-6 bg-slate-900/50 border border-white/10 rounded-2xl p-6">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-cyan-500 rounded-full"></span>
            Step 1: Select Purchase Agreement
          </h3>
          <select
            value={selectedAgreement}
            onChange={(e) => {
              setSelectedAgreement(e.target.value);
              handleAgreementSelect(e.target.value);
            }}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-cyan-500/50 outline-none"
          >
            <option value="">-- Select Active Agreement --</option>
            {agreements.map((agr) => (
              <option key={agr.id} value={agr.id}>
                {agr.id} - {agr.itemName} ({agr.vendor})
              </option>
            ))}
          </select>
        </div>

        {/* Step 2: Upload */}
        <div className="fade-in-entry mb-6 bg-slate-900/50 border border-white/10 rounded-2xl p-6">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-cyan-500 rounded-full"></span>
            Step 2: Upload Invoice
          </h3>

          <div className="relative group">
            <div
              onClick={() => selectedAgreement && !isScanning && document.getElementById("fileInput").click()}
              className={`relative border border-dashed rounded-2xl p-8 min-h-[200px] flex flex-col justify-center items-center bg-[#0B1120] ${
                !selectedAgreement ? "opacity-50 cursor-not-allowed border-slate-700" : "border-white/10 hover:border-cyan-500/30 cursor-pointer"
              }`}
            >
              <input id="fileInput" type="file" className="hidden" accept="image/*" onChange={handleFileSelect} disabled={!selectedAgreement || isScanning} />
              
              {isScanning ? (
                <div className="text-cyan-400 font-bold animate-pulse">{scanStatus}</div>
              ) : preview ? (
                 <img src={preview} alt="Invoice" className="h-64 object-contain" />
              ) : (
                <div className="text-center text-slate-400">Click to Upload Invoice Image</div>
              )}
            </div>
          </div>
        </div>

        {/* Step 3: Validation */}
        {extractedData && validationResults && (
          <div className="fade-in-entry mb-6 space-y-3">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-blue-500 rounded-full"></span>
              Step 3: Smart Contract Validation
            </h3>

            {/* Price Match */}
            <div className={`p-4 rounded-xl border flex items-center gap-3 ${validationResults.priceMatch.valid ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/30"}`}>
                 <span className="text-2xl">{validationResults.priceMatch.valid ? "✓" : "✕"}</span>
                 <div>
                    <div className={`font-bold text-sm ${validationResults.priceMatch.valid ? "text-emerald-400" : "text-red-400"}`}>
                       {validationResults.priceMatch.valid ? `✅ Price Match Verified` : `❌ Price Mismatch Detected`}
                    </div>
                    {!validationResults.priceMatch.valid && <div className="text-xs text-red-300 mt-1">{validationResults.priceMatch.message}</div>}
                 </div>
            </div>

            {/* Quantity Available */}
            <div className={`p-4 rounded-xl border flex items-center gap-3 ${validationResults.qtyAvailable.valid ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/30"}`}>
                 <span className="text-2xl">{validationResults.qtyAvailable.valid ? "✓" : "✕"}</span>
                 <div>
                    <div className={`font-bold text-sm ${validationResults.qtyAvailable.valid ? "text-emerald-400" : "text-red-400"}`}>
                       {validationResults.qtyAvailable.valid ? `✅ Quantity Available` : `❌ Quantity Exceeded`}
                    </div>
                 </div>
            </div>
            
             {/* Contract Period */}
             <div className={`p-4 rounded-xl border flex items-center gap-3 ${validationResults.contractValid.valid ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/30"}`}>
                 <span className="text-2xl">{validationResults.contractValid.valid ? "✓" : "✕"}</span>
                 <div>
                    <div className={`font-bold text-sm ${validationResults.contractValid.valid ? "text-emerald-400" : "text-red-400"}`}>
                       {validationResults.contractValid.valid ? `✅ Contract Period Valid` : `❌ Contract Period Invalid`}
                    </div>
                    {!validationResults.contractValid.valid && <div className="text-xs text-red-300 mt-1">{validationResults.contractValid.message}</div>}
                 </div>
            </div>

            {/* Daily Limit */}
            {validationResults.dailyLimit.needsCFO && (
              <div className="p-4 rounded-xl border bg-amber-500/5 border-amber-500/30 flex items-center gap-3">
                <span className="text-3xl">⚠️</span>
                <div className="flex-1">
                  <div className="font-bold text-sm text-amber-400">⚠️ Requires CFO Approval</div>
                  <div className="text-xs text-amber-300 mt-1">{validationResults.dailyLimit.message}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* EDITABLE DETAILS */}
        {isInvoiceUploaded && (
          <div className="fade-in-entry bg-[#0B1120] border border-white/5 rounded-xl p-6">
            <h3 className="text-white font-bold mb-4">Editable Invoice Details</h3>

            <div className="mb-4">
               <label className="text-slate-500 text-xs font-bold mb-1 block">Invoice Date</label>
               <input 
                 type="date" 
                 value={formData.date}
                 onChange={handleDateChange}
                 className="bg-slate-900 border border-white/10 rounded px-3 py-2 text-white text-sm focus:border-cyan-500/50 outline-none"
               />
            </div>

            <div className="space-y-3 mb-6">
              {formData.items.map((item) => (
                <div key={item.id} className="bg-slate-900/30 border border-white/5 rounded-lg p-4">
                   <div className="text-xs text-slate-500 font-bold mb-2">Item Details</div>
                   <input value={item.description} onChange={(e) => handleItemChange(item.id, "description", e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded px-3 py-2 text-white mb-3 text-sm" />
                   
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                         <label className="text-xs text-slate-500">Quantity</label>
                         <input type="text" value={formatThousand(item.quantity)} onChange={(e) => handleItemChange(item.id, "quantity", e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded px-3 py-2 text-white text-center" />
                      </div>
                      <div>
                         <label className="text-xs text-slate-500">Unit Price (Rp)</label>
                         <input type="text" value={formatThousand(item.unitPrice)} onChange={(e) => handleItemChange(item.id, "unitPrice", e.target.value)} className="w-full bg-slate-950 border border-white/10 rounded px-3 py-2 text-white text-right" />
                      </div>
                   </div>
                   <div className="mt-2 text-right text-xs text-slate-400">Total: {formatCurrency(item.total)}</div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center bg-slate-900 p-4 rounded-lg">
               <span className="text-sm text-slate-400">Grand Total</span>
               <span className="text-xl font-bold text-cyan-400">{formatCurrency(calculateGrandTotal())}</span>
            </div>

            <div className="flex gap-4 mt-5">
              <button
                onClick={() => navigate("/dashboard")}
                className="flex-1 py-4 font-bold rounded-lg text-sm uppercase bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-white transition-all"
              >
                Cancel
              </button>

              <button
                disabled={isSubmitDisabled}
                onClick={handleSubmit}
                className={`flex-[2] py-4 font-bold rounded-lg text-sm uppercase transition-all shadow-lg hover:scale-[1.02] ${
                  isSubmitDisabled
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed shadow-none hover:scale-100"
                    : validationResults?.dailyLimit.needsCFO
                    ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-amber-500/30 hover:shadow-amber-500/50"
                    : "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-cyan-500/30 hover:shadow-cyan-500/50"
                }`}
              >
                {!selectedAgreement
                  ? "⚠️ Select Agreement First"
                  : !isInvoiceUploaded
                  ? "⚠️ Upload Invoice First"
                  : hasValidationErrors
                  ? "❌ Validation Failed"
                  : validationResults?.dailyLimit.needsCFO
                  ? "📤 Submit for CFO Approval"
                  : "🚀 Auto-Approve & Mint"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadReceipt;