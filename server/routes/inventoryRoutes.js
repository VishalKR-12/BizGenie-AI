const express = require('express');
const router = express.Router();
const {
  getInventory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  syncInventory,
  bulkUpdateInventory
} = require('../controllers/inventoryController');

// Inventory CRUD
router.get('/', getInventory);
router.post('/', createInventoryItem);
router.put('/bulk', bulkUpdateInventory);
router.post('/sync', syncInventory);
router.put('/:id', updateInventoryItem);
router.delete('/:id', deleteInventoryItem);

module.exports = router;
