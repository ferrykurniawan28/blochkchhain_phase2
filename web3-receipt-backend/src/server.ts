// src/server.ts

// --- PATCH BIGINT (Supaya tidak error saat dikirim ke JSON) ---
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};
// -------------------------------------------------------------

import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = 4000;

// Middleware
app.use(cors());
app.use(express.json());

// --- ROUTES ---

// 1. GET VENDORS
app.get('/api/vendors', async (req, res) => {
  try {
    const vendors = await prisma.vendor.findMany({ select: { id: true, name: true } });
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil vendor' });
  }
});

// 2. GET CATEGORIES
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { is_active: true },
      select: { id: true, name: true }
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil kategori' });
  }
});

// 3. POST CREATE AGREEMENT
app.post('/api/agreements', async (req, res) => {
  const { vendorId, categoryId, title, startDate, endDate, paymentTerms, items, createdBy } = req.body;
  try {
    let calculatedTotal = 0;
    const formattedItems = items.map((item: any) => {
      const subtotal = item.quantity * item.unitPrice;
      calculatedTotal += subtotal;
      return {
        item_name: item.itemName,
        specifications: item.specifications,
        quantity: parseInt(item.quantity),
        unit_price: parseFloat(item.unitPrice),
        subtotal: subtotal
      };
    });

    const count = await prisma.agreement.count();
    const agreementId = `AGR-2025-${String(count + 1).padStart(3, '0')}`;

    const newAgreement = await prisma.agreement.create({
      data: {
        id: agreementId,
        vendor_id: vendorId,
        category_id: categoryId,
        title: title || `Agreement with Vendor`,
        start_date: new Date(startDate),
        end_date: new Date(endDate),
        payment_terms: paymentTerms,
        total_value: calculatedTotal,
        status: 'pending_vendor',
        created_by: createdBy,
        items: { create: formattedItems }
      }
    });

    console.log(`✅ Agreement Created: ${agreementId}`);
    res.json({ success: true, message: 'Agreement Draft Created!', data: newAgreement });
  } catch (error) {
    console.error("Error creating agreement:", error);
    res.status(500).json({ error: 'Gagal membuat agreement', details: error });
  }
});

// 4. GET ALL AGREEMENTS
app.get('/api/agreements', async (req, res) => {
  try {
    const agreements = await prisma.agreement.findMany({
      include: { vendor: { select: { name: true } }, items: true },
      orderBy: { created_at: 'desc' }
    });
    res.json(agreements);
  } catch (error) {
    res.status(500).json({ error: 'Gagal load agreements' });
  }
});

// 5. POST SUBMIT RECEIPT
app.post('/api/receipts', async (req, res) => {
  const { vendorName, invoiceNumber, date, totalAmount, taxAmount, items, agreementId, userId, status } = req.body;
  try {
    const mockTxHash = "0x" + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
    const mockIpfsCid = "Qm" + Array(44).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');

    const count = await prisma.receipt.count();
    const receiptId = `RCP-2025-${String(count + 1).padStart(4, '0')}`;

    const agreement = await prisma.agreement.findUnique({
        where: { id: agreementId },
        select: { category_id: true } 
    });

    if (!agreement) throw new Error("Agreement not found");

    const newReceipt = await prisma.receipt.create({
      data: {
        id: receiptId,
        user: { connect: { id: userId || "6cd72335-e7fc-4bc2-b8ca-5e5f91c2f4d1" } },        
        category: { connect: { id: agreement.category_id } }, 
        vendor_name: vendorName,
        invoice_number: invoiceNumber,
        receipt_date: new Date(date),
        subtotal: Number(totalAmount) - Number(taxAmount),
        tax_amount: Number(taxAmount),
        total_amount: Number(totalAmount),
        status: status === 'needs_cfo' ? 'pending_approval' : 'verified',
        ai_confidence_score: 0.95, 
        
        items: {
          create: items.map((item: any) => ({
            description: item.description,
            quantity: Number(item.quantity),
            unit_price: Number(item.unitPrice),
            total: Number(item.total),
            sequence: 1
          }))
        },

        blockchain_record: status !== 'needs_cfo' ? {
          create: {
            tx_hash: mockTxHash,
            block_number: 12345678,
            network: 'Lisk Sepolia'
          }
        } : undefined,

        ipfs_record: { create: { cid: mockIpfsCid, file_type: 'image/jpeg' } }
      }
    });

    console.log(`✅ Receipt Saved: ${receiptId} | Status: ${status}`);
    res.json({ success: true, data: newReceipt, txHash: mockTxHash });
  } catch (error) {
    console.error("Error saving receipt:", error);
    res.status(500).json({ error: 'Gagal menyimpan receipt', details: error });
  }
});

// 6. GET DASHBOARD STATS
app.get('/api/stats', async (req, res) => {
  try {
    const activeAgreements = await prisma.agreement.count({ where: { status: 'active' } });
    const pendingInvoices = await prisma.receipt.count({ where: { status: 'pending_approval' } });
    const approvedThisMonth = await prisma.receipt.count({
      where: {
        status: 'verified',
        created_at: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
      }
    });
    
    const totalValueData = await prisma.receipt.aggregate({
      _sum: { total_amount: true },
      where: {
        created_at: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
        status: 'verified'
      }
    });

    res.json({
      activeAgreements,
      pendingInvoices,
      approvedThisMonth,
      totalValueThisMonth: Number(totalValueData._sum.total_amount || 0)
    });
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil stats' });
  }
});

// 7. GET RECENT INVOICES
app.get('/api/receipts/recent', async (req, res) => {
  try {
    const receipts = await prisma.receipt.findMany({
      take: 5,
      orderBy: { created_at: 'desc' },
      include: { items: true, category: true }
    });
    res.json(receipts);
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil recent receipts' });
  }
});

// 8. GET ALL SUBMISSIONS
app.get('/api/receipts', async (req, res) => {
  try {
    const receipts = await prisma.receipt.findMany({
      orderBy: { created_at: 'desc' },
      include: { category: true, blockchain_record: true }
    });
    res.json(receipts);
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil data submissions' });
  }
});

// 9. GET PENDING ITEMS (CFO & VENDOR) - FIXED TYPESCRIPT ERROR
app.get('/api/approvals', async (req, res) => {
  const { role } = req.query; 

  try {
    // 🔥 PERBAIKAN: Definisikan tipe array explicitly
    let pendingAgreements: any[] = [];
    let pendingInvoices: any[] = [];

    if (role === 'vendor') {
        pendingAgreements = await prisma.agreement.findMany({
            where: { status: 'pending_vendor' },
            include: { vendor: true }
        });
    } else {
        // CFO View
        pendingAgreements = await prisma.agreement.findMany({
            where: { status: 'pending_cfo' },
            include: { vendor: true }
        });
        
        pendingInvoices = await prisma.receipt.findMany({
            where: { status: 'pending_approval' },
            include: { category: true }
        });
    }

    res.json({
      agreements: pendingAgreements,
      invoices: pendingInvoices,
      totalPending: pendingAgreements.length + pendingInvoices.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil data approval' });
  }
});

// 10. POST ACTION (GENERAL APPROVAL FLOW) - FIXED TYPESCRIPT ERROR
app.post('/api/action', async (req, res) => {
  const { id, type, action, role, note, userId } = req.body; 

  try {
    let nextStatus = '';
    let receiptStatus = '';

    if (type === 'agreement') {
        if (action === 'reject') {
            nextStatus = 'rejected';
        } else {
            if (role === 'vendor') {
                nextStatus = 'pending_cfo'; 
            } else {
                nextStatus = 'active'; 
            }
        }
        
        // 🔥 PERBAIKAN: Gunakan 'as any' untuk memaksa status string
        await prisma.agreement.update({
            where: { id },
            data: { status: nextStatus as any }
        });

    } else if (type === 'invoice') {
        receiptStatus = action === 'approve' ? 'verified' : 'rejected';
        const mockTxHash = action === 'approve' ? "0x" + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('') : "";
        
        // 🔥 PERBAIKAN: Gunakan 'as any' untuk status
        await prisma.receipt.update({
            where: { id },
            data: { 
                status: receiptStatus as any,
                blockchain_record: action === 'approve' ? {
                    create: {
                        tx_hash: mockTxHash,
                        block_number: 12345678,
                        network: 'Lisk Sepolia'
                    }
                } : undefined
            }
        });
    }

    await prisma.approvalLog.create({
      data: {
        agreement_id: type === 'agreement' ? id : null,
        receipt_id: type === 'invoice' ? id : null,
        approver_id: userId || 'system',
        role_at_time: role || 'cfo',
        action: action.toUpperCase(),
        notes: note
      }
    });

    res.json({ success: true, message: `Action processed.` });

  } catch (error) {
    console.error("Action Error:", error);
    res.status(500).json({ error: 'Gagal memproses action' });
  }
});

// 11. GENERATE ZK PROOF
app.post('/api/zk/generate', async (req, res) => {
  const { dateRange, rangeProof, purpose, userId } = req.body;

  try {
    const startDate = new Date(dateRange.start);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(dateRange.end);
    endDate.setHours(23, 59, 59, 999);

    console.log("---------------- ZK DEBUG ----------------");
    console.log("Range Query:", startDate.toISOString(), "s/d", endDate.toISOString());

    const totalSpending = await prisma.receipt.aggregate({
      _sum: { total_amount: true },
      where: {
        receipt_date: {
          gte: startDate,
          lte: endDate
        },
        status: 'verified'
      }
    });

    const actualAmount = Number(totalSpending._sum.total_amount || 0);
    const min = Number(rangeProof.min);
    const max = Number(rangeProof.max);

    console.log("💰 Total Found in DB:", actualAmount);
    console.log("🔍 Logic:", rangeProof.type, "Min:", min, "Max:", max);

    let isValid = false;
    if (rangeProof.type === 'between') {
      isValid = actualAmount >= min && actualAmount <= max;
    } else if (rangeProof.type === 'less-than') {
      isValid = actualAmount < max;
    } else if (rangeProof.type === 'greater-than') {
      isValid = actualAmount > min;
    }

    console.log("✅ Valid?", isValid);

    if (!isValid) {
      return res.status(400).json({ 
        error: "Proof Generation Failed: Actual spending data does not satisfy the claim." 
      });
    }

    const proofId = `ZKP-${Date.now()}`;
    const mockHash = "0x" + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');

    // 🔥 HARDCODE ID YANG PASTI BENAR DARI DATA KAMU
    // ID CFO: 6cd72335-e7fc-4bc2-b8ca-5e5f91c2f4d1
    const VALID_USER_ID = "6cd72335-e7fc-4bc2-b8ca-5e5f91c2f4d1"; 

    console.log("Connecting Proof to User ID:", VALID_USER_ID);

   const newProof = await prisma.zKProof.create({
      data: {
        id: proofId,
        user: { connect: { id: VALID_USER_ID } }, // Paksa pakai ID ini
        name: purpose || "General Expenditure Proof",
        purpose: purpose,
        date_range_start: startDate,
        date_range_end: endDate,
        proof_type: rangeProof.type,
        range_min: min,
        range_max: max,
        proof_hash: mockHash,
        status: 'valid',
        expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
      }
    });

    res.json({ success: true, proof: newProof });

  } catch (error) {
    console.error("ZK Error:", error);
    res.status(500).json({ error: 'Gagal generate proof' });
  }
});

// 12. GET ZK PROOFS
app.get('/api/zk/proofs', async (req, res) => {
  try {
    const proofs = await prisma.zKProof.findMany({
      orderBy: { created_at: 'desc' }
    });
    res.json(proofs);
  } catch (error) {
    res.status(500).json({ error: 'Gagal load proofs' });
  }
});


// 13. VERIFY ZK PROOF (PUBLIC ACCESS) - WITH DEBUGGING
app.get('/api/zk/verify/:id', async (req, res) => {
  const { id } = req.params;
  console.log("🔍 [DEBUG] Mencari Proof ID:", id);

  try {
    const proof = await prisma.zKProof.findUnique({
      where: { id },
      include: {
        user: { select: { organization_name: true, wallet_address: true } }
      }
    });

    if (!proof) {
      console.log("❌ [DEBUG] Proof TIDAK DITEMUKAN di database.");
      return res.status(404).json({ error: 'Proof not found' });
    }

    console.log("✅ [DEBUG] Proof Ditemukan:", proof.id);
    
    // Konversi Decimal ke String manual (Jaga-jaga error serialisasi)
    const sanitizedProof = JSON.parse(JSON.stringify(proof, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    ));

    res.json(sanitizedProof);

  } catch (error) {
    console.error("💥 [DEBUG] Error Backend:", error);
    res.status(500).json({ error: 'Gagal verifikasi proof' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Backend Server berjalan di http://localhost:${PORT}`);
});