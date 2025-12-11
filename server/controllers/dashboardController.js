const Invoice = require('../models/Invoice');
const InventoryItem = require('../models/Inventory');
const InventoryActivity = require('../models/InventoryActivity');
const User = require('../models/User');
const { DEMO_INVOICES, DEMO_INVENTORY } = require('../utils/demoData');

const DEMO_USER_ID = 'demo_user_001';

// Helper to ensure userId provided
const ensureUserId = (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    res.status(400).json({ message: 'User ID is required' });
    return null;
  }
  return userId;
};

// @desc    Dashboard summary stats for cards/widgets
// @route   GET /api/dashboard/summary
// @access  Private
const getDashboardSummary = async (req, res) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  try {
    const invoices = await Invoice.find({ userId });

    const totalInvoices = invoices.length;
    const monthlyRevenue = invoices.reduce((sum, inv) => sum + (inv.tax_summary?.total || 0), 0);
    const pendingPayments = invoices
      .filter(inv => inv.insights?.classification?.toLowerCase().includes('pending'))
      .reduce((sum, inv) => sum + (inv.tax_summary?.total || 0), 0);

    // Top items by amount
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

    // Simple expense breakdown (synthetic but derived from monthlyRevenue)
    const expenseSummary = [
      { category: 'Materials', amount: monthlyRevenue * 0.5 },
      { category: 'Logistics', amount: monthlyRevenue * 0.15 },
      { category: 'Payroll', amount: monthlyRevenue * 0.25 },
      { category: 'Others', amount: monthlyRevenue * 0.1 },
    ];

    // Inventory alerts from inventory collection
    const items = await InventoryItem.find({ userId });
    const inventoryAlerts = items
      .filter(item => item.status === 'Low Stock' || item.status === 'Out of Stock')
      .slice(0, 3)
      .map(item => `Low stock: ${item.name}`);

    res.json({
      dashboard_stats: {
        total_invoices: totalInvoices,
        monthly_revenue: monthlyRevenue,
        top_items: topItems,
        pending_payments: pendingPayments,
        expense_summary: expenseSummary,
        inventory_alerts: inventoryAlerts,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Monthly revenue trend for charts
// @route   GET /api/dashboard/monthly
// @access  Private
const getMonthlyTrend = async (req, res) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  try {
    const pipeline = [
      { $match: { userId } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          total: { $sum: { $ifNull: ['$tax_summary.total', 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ];

    const agg = await Invoice.aggregate(pipeline);

    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthly = agg.map(entry => ({
      name: monthNames[entry._id.month - 1],
      income: entry.total,
    }));

    res.json({ monthly });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Recent invoices for activity widgets
// @route   GET /api/dashboard/recent
// @access  Private
const getRecentInvoices = async (req, res) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  try {
    const invoices = await Invoice.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Basic error/health metrics about invoices
// @route   GET /api/dashboard/errors
// @access  Private
const getErrorStats = async (req, res) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  try {
    const invoices = await Invoice.find({ userId });

    const total = invoices.length;
    const errorInvoices = invoices.filter(inv => inv.insights && inv.insights.is_tax_correct && inv.insights.is_tax_correct.toUpperCase() !== 'YES');
    const errors = errorInvoices.length;
    const accuracy = total > 0 ? Math.round(((total - errors) / total) * 100) : 100;

    res.json({ total, errors, accuracy });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Recent inventory/invoice activity feed
// @route   GET /api/dashboard/recent-activity
// @access  Private
const getRecentActivity = async (req, res) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  try {
    const activities = await InventoryActivity.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(
      activities.map(act => ({
        id: act._id,
        message: act.message,
        type: act.type,
        timestamp: act.createdAt,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Quick stats for right-hand widgets (users, invoices, accuracy, etc.)
// @route   GET /api/dashboard/quick-stats
// @access  Private
const getQuickStats = async (req, res) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  try {
    // Demo account: compute stats from in-memory demo data, no DB required
    if (userId === DEMO_USER_ID) {
      const totalUsers = 1;
      const totalInvoices = DEMO_INVOICES.length;
      const vendorsSet = new Set();
      DEMO_INVOICES.forEach((inv) => {
        if (inv.supplier && inv.supplier.name) {
          vendorsSet.add(inv.supplier.name);
        }
      });
      const vendors = vendorsSet.size;
      const totalProducts = DEMO_INVENTORY.length;

      const failedInvoices = DEMO_INVOICES.filter(
        (inv) =>
          inv.insights &&
          inv.insights.is_tax_correct &&
          inv.insights.is_tax_correct.toUpperCase() !== 'YES'
      );
      const failedCount = failedInvoices.length;
      const accuracy = totalInvoices > 0
        ? Number((((totalInvoices - failedCount) / totalInvoices) * 100).toFixed(1))
        : 100;

      const monthlyUploadCount = DEMO_INVOICES.length;

      return res.json({
        totalUsers,
        totalInvoices,
        processedToday: 0,
        vendors,
        totalProducts,
        accuracy,
        monthlyUploadCount,
        failedCount,
      });
    }

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    // Fetch core collections in parallel
    const [totalUsers, invoices, inventoryItems, processedToday, monthlyUploadCount] =
      await Promise.all([
        User.countDocuments({}),
        Invoice.find({ userId }),
        InventoryItem.find({ userId }),
        Invoice.countDocuments({ userId, createdAt: { $gte: startOfDay, $lt: endOfDay } }),
        Invoice.countDocuments({ userId, createdAt: { $gte: startOfMonth, $lt: endOfMonth } }),
      ]);

    const totalInvoices = invoices.length;

    const vendorsSet = new Set();
    invoices.forEach((inv) => {
      if (inv.supplier && inv.supplier.name) {
        vendorsSet.add(inv.supplier.name);
      }
    });
    const vendors = vendorsSet.size;

    const totalProducts = inventoryItems.length;

    let failedCount = 0;
    invoices.forEach((inv) => {
      if (
        inv.insights &&
        inv.insights.is_tax_correct &&
        inv.insights.is_tax_correct.toUpperCase() !== 'YES'
      ) {
        failedCount += 1;
      }
    });

    const accuracy = totalInvoices > 0
      ? Number((((totalInvoices - failedCount) / totalInvoices) * 100).toFixed(1))
      : 100;

    res.json({
      totalUsers,
      totalInvoices,
      processedToday,
      vendors,
      totalProducts,
      accuracy,
      monthlyUploadCount,
      failedCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Popular products based on invoice line-items
// @route   GET /api/dashboard/popular-products
// @access  Private
const getPopularProducts = async (req, res) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  try {
    // Demo: compute from DEMO_INVOICES only
    if (userId === DEMO_USER_ID) {
      const counts = {};
      DEMO_INVOICES.forEach((inv) => {
        (inv.items || []).forEach((item) => {
          const name = item.description || 'Unknown';
          counts[name] = (counts[name] || 0) + 1;
        });
      });

      const popular = Object.entries(counts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      return res.json(popular);
    }

    const pipeline = [
      { $match: { userId } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.description',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ];

    const agg = await Invoice.aggregate(pipeline);

    const popular = agg.map((entry) => ({
      name: entry._id || 'Unknown',
      count: entry.count,
    }));

    res.json(popular);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardSummary,
  getMonthlyTrend,
  getRecentInvoices,
  getErrorStats,
  getRecentActivity,
  getQuickStats,
  getPopularProducts,
};
