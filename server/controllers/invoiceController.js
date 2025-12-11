const Invoice = require('../models/Invoice');
const { DEMO_INVOICES } = require('../utils/demoData');

const DEMO_USER_ID = 'demo_user_001';

function getDemoInvoiceById(id) {
  if (!id || typeof id !== 'string') return null;
  if (!id.startsWith('demo_invoice_')) return null;
  const parts = id.split('_');
  const idxStr = parts[parts.length - 1];
  const idx = Number.parseInt(idxStr, 10) - 1;
  if (!Number.isInteger(idx) || idx < 0 || idx >= DEMO_INVOICES.length) return null;
  const base = DEMO_INVOICES[idx];
  return {
    ...base,
    _id: id,
    userId: DEMO_USER_ID,
    isDemo: true,
  };
}

// @desc    Get all invoices for a user
// @route   GET /api/invoices
// @access  Private
const getInvoices = async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Demo account: return mock invoices without requiring a real MongoDB user
    if (userId === DEMO_USER_ID) {
      const demoInvoicesWithIds = DEMO_INVOICES.map((inv, idx) => ({
        ...inv,
        _id: `demo_invoice_${idx + 1}`,
        userId,
        isDemo: true,
      }));
      return res.json(demoInvoicesWithIds);
    }

    const invoices = await Invoice.find({ userId }).sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single invoice by ID
// @route   GET /api/invoices/:id
// @access  Private
const getInvoiceById = async (req, res) => {
  try {
    const demoInvoice = getDemoInvoiceById(req.params.id);
    if (demoInvoice) {
      return res.json(demoInvoice);
    }

    const invoice = await Invoice.findById(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new invoice
// @route   POST /api/invoices
// @access  Private
const createInvoice = async (req, res) => {
  try {
    const { userId, invoiceData, isDemo = false } = req.body;
    
    if (!userId || !invoiceData) {
      return res.status(400).json({ message: 'User ID and invoice data are required' });
    }

    const invoice = await Invoice.create({
      userId,
      isDemo,
      ...invoiceData
    });

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk create invoices
// @route   POST /api/invoices/save
// @access  Private
const saveInvoicesBulk = async (req, res) => {
  try {
    const { userId, invoices } = req.body || {};

    if (!userId || !Array.isArray(invoices) || invoices.length === 0) {
      return res.status(400).json({ success: false, error: 'User ID and non-empty invoices array are required' });
    }

    // Basic validation of each invoice shape; they should match InvoiceData payloads
    const docs = invoices.map((invoiceData) => {
      if (!invoiceData || !invoiceData.invoice_details || !invoiceData.tax_summary) {
        throw new Error('Invalid invoice payload in bulk request');
      }

      return {
        userId,
        isDemo: false,
        ...invoiceData,
      };
    });

    const result = await Invoice.insertMany(docs);

    return res.status(201).json({ success: true, savedCount: result.length });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

// Legacy name kept for backward compatibility (not used by current frontend)
const createInvoicesBulk = saveInvoicesBulk;

// @desc    Update invoice
// @route   PUT /api/invoices/:id
// @access  Private
const updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    Object.assign(invoice, req.body);
    await invoice.save();

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
// @access  Private
const deleteInvoice = async (req, res) => {
  try {
    const demoInvoice = getDemoInvoiceById(req.params.id);
    if (demoInvoice) {
      // No-op delete for demo invoices
      return res.json({ message: 'Demo invoice deleted successfully (no-op)' });
    }

    const invoice = await Invoice.findById(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    await invoice.deleteOne();
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get analytics for user
// @route   GET /api/invoices/analytics
// @access  Private
const getAnalytics = async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const invoices = await Invoice.find({ userId });

    // Calculate analytics
    const totalInvoices = invoices.length;
    const monthlyRevenue = invoices.reduce((sum, inv) => sum + (inv.tax_summary?.total || 0), 0);
    const pendingPayments = invoices
      .filter(inv => inv.insights?.classification?.toLowerCase().includes('pending'))
      .reduce((sum, inv) => sum + (inv.tax_summary?.total || 0), 0);

    // Top items calculation
    const itemCounts = {};
    invoices.forEach(inv => {
      inv.items?.forEach(item => {
        const name = item.description || 'Unknown';
        if (!itemCounts[name]) {
          itemCounts[name] = 0;
        }
        itemCounts[name] += item.amount || 0;
      });
    });

    const topItems = Object.entries(itemCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Expense summary
    const expenseSummary = [
      { category: 'Materials', amount: monthlyRevenue * 0.5 },
      { category: 'Logistics', amount: monthlyRevenue * 0.15 },
      { category: 'Payroll', amount: monthlyRevenue * 0.25 },
      { category: 'Others', amount: monthlyRevenue * 0.1 }
    ];

    // Inventory alerts
    const inventoryAlerts = [];
    invoices.slice(0, 5).forEach(inv => {
      if (inv.insights?.inventory_updates) {
        inv.insights.inventory_updates.forEach(update => {
          if (update.action === 'decrease' && update.quantity > 50) {
            inventoryAlerts.push(`Low stock warning: ${update.item}`);
          }
        });
      }
    });

    res.json({
      dashboard_stats: {
        total_invoices: totalInvoices,
        monthly_revenue: monthlyRevenue,
        top_items: topItems,
        pending_payments: pendingPayments,
        expense_summary: expenseSummary,
        inventory_alerts: inventoryAlerts.slice(0, 3)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get invoice as JSON download
// @route   GET /api/invoices/:id/json
// @access  Private
const getInvoiceJson = async (req, res) => {
  try {
    const demoInvoice = getDemoInvoiceById(req.params.id);
    if (demoInvoice) {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="invoice_${demoInvoice.invoice_details?.invoice_no || 'export'}.json"`
      );
      return res.status(200).send(demoInvoice);
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="invoice_${invoice.invoice_details?.invoice_no || 'export'}.json"`);
    return res.status(200).send(invoice);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get invoice as CSV download
// @route   GET /api/invoices/:id/csv
// @access  Private
const getInvoiceCsv = async (req, res) => {
  try {
    const demoInvoice = getDemoInvoiceById(req.params.id);
    if (demoInvoice) {
      const headers = [
        'Invoice No',
        'Date',
        'Supplier',
        'Customer',
        'Item Description',
        'Qty',
        'Rate',
        'Amount',
        'Total',
      ];

      const rows = (demoInvoice.items || []).map((item) => [
        `"${demoInvoice.invoice_details?.invoice_no || ''}"`,
        `"${demoInvoice.invoice_details?.date || ''}"`,
        `"${demoInvoice.supplier?.name || ''}"`,
        `"${demoInvoice.customer?.name || ''}"`,
        `"${item.description || ''}"`,
        item.qty ?? '',
        item.rate ?? '',
        item.amount ?? '',
        demoInvoice.tax_summary?.total ?? '',
      ].join(','));

      const content = [headers.join(','), ...rows].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="invoice_${demoInvoice.invoice_details?.invoice_no || 'export'}.csv"`
      );
      return res.status(200).send(content);
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    const headers = [
      'Invoice No',
      'Date',
      'Supplier',
      'Customer',
      'Item Description',
      'Qty',
      'Rate',
      'Amount',
      'Total',
    ];

    const rows = (invoice.items || []).map((item) => [
      `"${invoice.invoice_details?.invoice_no || ''}"`,
      `"${invoice.invoice_details?.date || ''}"`,
      `"${invoice.supplier?.name || ''}"`,
      `"${invoice.customer?.name || ''}"`,
      `"${item.description || ''}"`,
      item.qty ?? '',
      item.rate ?? '',
      item.amount ?? '',
      invoice.tax_summary?.total ?? '',
    ].join(','));

    const content = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="invoice_${invoice.invoice_details?.invoice_no || 'export'}.csv"`);
    return res.status(200).send(content);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  saveInvoicesBulk,
  createInvoicesBulk,
  updateInvoice,
  deleteInvoice,
  getAnalytics,
  getInvoiceJson,
  getInvoiceCsv,
};
