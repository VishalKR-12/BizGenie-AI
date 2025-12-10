const Invoice = require('../models/Invoice');

// @desc    Get all invoices for a user
// @route   GET /api/invoices
// @access  Private
const getInvoices = async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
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

module.exports = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getAnalytics
};
