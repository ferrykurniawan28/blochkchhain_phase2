// src/services/api.js

const API_BASE_URL = "http://localhost:4000/api";

const fetchData = async (endpoint) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);
    if (!response.ok) throw new Error("Network response was not ok");
    return await response.json();
  } catch (error) {
    console.error(`Error fetching ${endpoint}:`, error);
    return [];
  }
};

export const apiService = {
  // Ambil Data Master untuk Dropdown
  getVendors: () => fetchData("/vendors"),
  getCategories: () => fetchData("/categories"),
  
  // Dashboard & List
  getAgreements: () => fetchData("/agreements"),

  getDashboardStats: () => fetchData("/stats"),
  getRecentInvoices: () => fetchData("/receipts/recent"),
  getAllReceipts: () => fetchData("/receipts"),

//   getCFOApprovals: () => fetchData("/cfo/approvals"),

  // UPDATE: Support Role (default cfo, tapi temanmu bisa kirim 'vendor')
  getApprovals: (role = 'cfo') => fetchData(`/approvals?role=${role}`),

  getZKProofs: () => fetchData("/zk/proofs"),

  // TAMBAHKAN INI:
  submitReceipt: async (payload) => {
    try {
      const response = await fetch(`${API_BASE_URL}/receipts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to submit receipt");
      return result;
    } catch (error) {
      console.error("Error submitting receipt:", error);
      throw error;
    }
  },

  // Create Agreement Baru
  createAgreement: async (payload) => {
    try {
      const response = await fetch(`${API_BASE_URL}/agreements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to create");
      return result;
    } catch (error) {
      console.error("Error submitting agreement:", error);
      throw error;
    }
  },

  submitAction: async (payload) => {
    try {
      const response = await fetch(`${API_BASE_URL}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return await response.json();
    } catch (error) {
      console.error("Action Error:", error);
      throw error;
    }
  },

//   cfoAction: async (payload) => {
//     try {
//       const response = await fetch(`${API_BASE_URL}/cfo/action`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       return await response.json();
//     } catch (error) {
//       console.error("CFO Action Error:", error);
//       throw error;
//     }
//   }, 

  generateZKProof: async (payload) => {
    try {
      const response = await fetch(`${API_BASE_URL}/zk/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Proof generation failed");
      return result;
    } catch (error) {
      console.error("ZK Gen Error:", error);
      throw error;
    }
  },
};