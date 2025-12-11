const express = require('express');
const router = express.Router();
const {
  getInventory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  syncInventory,
  bulkUpdateInventory,
  getInventoryStats,
  getInventoryActivity
} = require('../controllers/inventoryController');

// Inventory CRUD
router.get('/', getInventory);
router.post('/', createInventoryItem);
router.put('/bulk', bulkUpdateInventory);
router.post('/sync', syncInventory);
router.get('/stats', getInventoryStats);
router.get('/activity', getInventoryActivity);
router.put('/:id', updateInventoryItem);
router.delete('/:id', deleteInventoryItem);

module.exports = router;
