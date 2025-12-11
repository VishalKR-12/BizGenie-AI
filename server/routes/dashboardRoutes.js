const express = require('express');
const router = express.Router();
const {
  getDashboardSummary,
  getMonthlyTrend,
  getRecentInvoices,
  getErrorStats,
  getRecentActivity,
  getQuickStats,
  getPopularProducts,
} = require('../controllers/dashboardController');

router.get('/summary', getDashboardSummary);
router.get('/monthly', getMonthlyTrend);
router.get('/recent', getRecentInvoices);
router.get('/errors', getErrorStats);
router.get('/recent-activity', getRecentActivity);
router.get('/quick-stats', getQuickStats);
router.get('/popular-products', getPopularProducts);

module.exports = router;
