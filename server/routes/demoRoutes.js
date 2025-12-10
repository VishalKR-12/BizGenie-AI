const express = require('express');
const router = express.Router();
const {
  seedDemoData,
  clearDemoData,
  resetDemoData
} = require('../controllers/demoController');

// Demo data management
router.post('/seed', seedDemoData);
router.delete('/clear', clearDemoData);
router.post('/reset', resetDemoData);

module.exports = router;
