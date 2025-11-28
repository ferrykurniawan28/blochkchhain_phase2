// --- PATCH BIGINT (Supaya tidak error saat dikirim ke JSON) ---
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};
// -------------------------------------------------------------

// src/server.ts
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = 4000; // Kita bedakan dari React (biasanya 5173 atau 3000)

// Middleware
app.use(cors());
app.use(express.json());

// --- ROUTES ---

// 1. GET VENDORS (Untuk Dropdown Frontend)
app.get('/api/vendors', async (req, res) => {
  try {
    const vendors = await prisma.vendor.findMany({
      select: { id: true, name: true } // Ambil yang perlu aja
    });
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil vendor' });
  }
});

// 2. GET CATEGORIES (Untuk Dropdown Frontend)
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

// 3. POST CREATE AGREEMENT (Inti Fitur)
app.post('/api/agreements', async (req, res) => {
  const { 
    vendorId, 
    categoryId, 
    title, 
    startDate, 
    endDate, 
    paymentTerms, 
    items, // Array of items
    createdBy // User ID (Finance Admin)
  } = req.body;

  try {
    // A. Hitung Total Value di Backend (Jangan percaya Frontend)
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

    // B. Generate ID Unik (AGR-YYYY-XXX)
    const count = await prisma.agreement.count();
    const agreementId = `AGR-2025-${String(count + 1).padStart(3, '0')}`;

    // C. Simpan ke Database (Transaction: Header + Items)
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
        status: 'pending_vendor', // Default status sesuai flow
        created_by: createdBy, // Dari User yang login
        items: {
          create: formattedItems
        }
      }
    });

    console.log(`✅ Agreement Created: ${agreementId}`);
    res.json({ 
      success: true, 
      message: 'Agreement Draft Created!', 
      data: newAgreement 
    });

  } catch (error) {
    console.error("Error creating agreement:", error);
    res.status(500).json({ error: 'Gagal membuat agreement', details: error });
  }
});

// 4. GET ALL AGREEMENTS (Untuk Dashboard)
app.get('/api/agreements', async (req, res) => {
  try {
    const agreements = await prisma.agreement.findMany({
      include: {
        vendor: { select: { name: true } },
        items: true // Sertakan detail item
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(agreements);
  } catch (error) {
    res.status(500).json({ error: 'Gagal load agreements' });
  }
});

// 5. POST SUBMIT RECEIPT (Menyimpan Invoice yang sudah Valid)
app.post('/api/receipts', async (req, res) => {
  const { 
    vendorName, 
    invoiceNumber, 
    date, 
    totalAmount, 
    taxAmount, 
    items, 
    agreementId, 
    userId, 
    status 
  } = req.body;

  try {
    // A. MOCKING BLOCKCHAIN 
    const mockTxHash = "0x" + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
    const mockIpfsCid = "Qm" + Array(44).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');

    // B. GENERATE RECEIPT ID
    const count = await prisma.receipt.count();
    const receiptId = `RCP-2025-${String(count + 1).padStart(4, '0')}`;

    // Ambil category_id dari agreement dulu untuk safety
    const agreement = await prisma.agreement.findUnique({
        where: { id: agreementId },
        select: { category_id: true } 
    });

    if (!agreement) throw new Error("Agreement not found");

    // C. SIMPAN KE DB (Receipt + Items + BlockchainRecord)
    const newReceipt = await prisma.receipt.create({
      data: {
        id: receiptId,
        
        // --- PERBAIKAN DI SINI (Gunakan connect) ---
        user: { 
            connect: { id: userId } 
        },
        category: { 
            connect: { id: agreement.category_id } 
        }, 
        // -------------------------------------------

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

        ipfs_record: {
          create: {
            cid: mockIpfsCid,
            file_type: 'image/jpeg'
          }
        }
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
        created_at: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) // Awal bulan ini
        }
      }
    });
    
    // Total Value (Sum of total_amount)
    const totalValueData = await prisma.receipt.aggregate({
      _sum: { total_amount: true },
      where: {
        created_at: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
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
      include: { 
        items: true,
        category: true // Opsional kalau butuh nama kategori
      }
    });
    res.json(receipts);
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil recent receipts' });
  }
});

// 8. GET ALL SUBMISSIONS (AUDITOR VIEW)
app.get('/api/receipts', async (req, res) => {
  try {
    const receipts = await prisma.receipt.findMany({
      orderBy: { created_at: 'desc' },
      include: {
        category: true,        // Untuk nama kategori
        blockchain_record: true // Untuk Tx Hash & Block No
      }
    });
    res.json(receipts);
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil data submissions' });
  }
});

// 9. GET CFO APPROVALS (PENDING ITEMS)
app.get('/api/cfo/approvals', async (req, res) => {
  try {
    // A. Pending Agreements
    const pendingAgreements = await prisma.agreement.findMany({
      where: { status: 'pending_cfo' },
      include: { vendor: true }
    });

    // B. Pending Invoices (Over Limit / Fraud)
    const pendingInvoices = await prisma.receipt.findMany({
      where: { status: 'pending_approval' },
      include: { category: true }
    });

    res.json({
      agreements: pendingAgreements,
      invoices: pendingInvoices,
      totalPending: pendingAgreements.length + pendingInvoices.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Gagal ambil data approval' });
  }
});

// 10. POST CFO ACTION (APPROVE/REJECT)
app.post('/api/cfo/action', async (req, res) => {
  const { id, type, action, note, userId } = req.body; // type: 'agreement' | 'invoice'

  try {
    const status = action === 'approve' ? 'active' : 'rejected'; // Untuk Agreement
    const receiptStatus = action === 'approve' ? 'verified' : 'rejected'; // Untuk Receipt

    let result;

    if (type === 'agreement') {
      result = await prisma.agreement.update({
        where: { id },
        data: { status }
      });
    } else if (type === 'invoice') {
      // PERBAIKAN: Generate string selalu (biar tidak null type error), tapi dipakai cuma pas approve
      const mockTxHash = "0x" + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
      
      // Update Receipt
      result = await prisma.receipt.update({
        where: { id },
        data: { 
            status: receiptStatus,
            // Jika diapprove, buat blockchain record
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

    // Log Approval History
    await prisma.approvalLog.create({
      data: {
        agreement_id: type === 'agreement' ? id : null,
        receipt_id: type === 'invoice' ? id : null,
        approver_id: userId,
        role_at_time: 'cfo',
        action: action.toUpperCase(),
        notes: note
      }
    });

    res.json({ success: true, message: `${type} ${action}d successfully` });

  } catch (error) {
    console.error("Approval Error:", error);
    res.status(500).json({ error: 'Gagal memproses approval' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Backend Server berjalan di http://localhost:${PORT}`);
});