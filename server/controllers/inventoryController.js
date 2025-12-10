const InventoryItem = require('../models/Inventory');
const Invoice = require('../models/Invoice');

// @desc    Get all inventory items for a user
// @route   GET /api/inventory
// @access  Private
const getInventory = async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const items = await InventoryItem.find({ userId }).sort({ updatedAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create inventory item
// @route   POST /api/inventory
// @access  Private
const createInventoryItem = async (req, res) => {
  try {
    const { userId, items, isDemo = false } = req.body;
    
    console.log('🔄 Creating inventory items...');
    console.log('userId:', userId);
    console.log('items count:', items?.length);
    console.log('isDemo:', isDemo);
    
    if (!userId || !items || !Array.isArray(items)) {
      console.error('❌ Missing required fields');
      return res.status(400).json({ message: 'User ID and items array are required' });
    }

    // Validate userId is a valid MongoDB ObjectId
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      console.error('❌ Invalid userId format:', userId);
      return res.status(400).json({ 
        message: 'Invalid user ID format. Please logout and login again to get a valid session.',
        hint: 'You may be using an old session. Clear your browser data and login again.' 
      });
    }

    console.log('Items to create:', JSON.stringify(items, null, 2));
    
    const createdItems = await InventoryItem.insertMany(
      items.map(item => ({ 
        ...item, 
        userId, 
        isDemo,
        updatedFrom: 'inventory_hub',
        updatedAt: new Date()
      }))
    );

    console.log('✅ Successfully created', createdItems.length, 'items');
    res.status(201).json(createdItems);
  } catch (error) {
    console.error('❌ Inventory creation error:', error.message);
    console.error('❌ Full error:', error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Private
const updateInventoryItem = async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    Object.assign(item, req.body);
    item.lastUpdated = 'Modified';
    item.updatedFrom = 'inventory_hub';
    item.updatedAt = new Date();
    await item.save();

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
// @access  Private
const deleteInventoryItem = async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    await item.deleteOne();
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Sync inventory from pending invoices
// @route   POST /api/inventory/sync
// @access  Private
const syncInventory = async (req, res) => {
  try {
    const { userId, invoiceIds } = req.body;
    
    if (!userId || !invoiceIds || !Array.isArray(invoiceIds)) {
      return res.status(400).json({ message: 'User ID and invoice IDs are required' });
    }

    const invoices = await Invoice.find({ _id: { $in: invoiceIds }, userId });
    
    // Process inventory updates from invoices
    const updates = [];
    
    for (const invoice of invoices) {
      if (invoice.items) {
        for (const item of invoice.items) {
          const existingItem = await InventoryItem.findOne({
            userId,
            name: { $regex: new RegExp(item.description, 'i') }
          });

          if (existingItem) {
            // Update existing item
            const action = invoice.supplier?.name ? 'increase' : 'decrease';
            existingItem.quantity += action === 'increase' ? item.qty : -item.qty;
            existingItem.lastUpdated = 'Just Updated';
            existingItem.updatedFrom = 'invoice_sync';
            existingItem.updatedAt = new Date();
            await existingItem.save();
            updates.push(existingItem);
          } else {
            // Create new item
            const newItem = await InventoryItem.create({
              userId,
              isDemo: invoice.isDemo || false,
              name: item.description,
              category: 'Auto-Generated',
              quantity: item.qty,
              unit: 'pcs',
              lastUpdated: 'Just Added',
              updatedFrom: 'invoice_sync',
              updatedAt: new Date()
            });
            updates.push(newItem);
          }
        }
      }
    }

    res.json({
      message: 'Inventory synced successfully',
      updatedItems: updates
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk update inventory
// @route   PUT /api/inventory/bulk
// @access  Private
const bulkUpdateInventory = async (req, res) => {
  try {
    const { userId, items } = req.body;
    
    if (!userId || !items || !Array.isArray(items)) {
      return res.status(400).json({ message: 'User ID and items array are required' });
    }

    const updates = [];
    
    for (const itemData of items) {
      if (itemData.id) {
        const item = await InventoryItem.findById(itemData.id);
        if (item && item.userId.toString() === userId) {
          Object.assign(item, itemData);
          item.lastUpdated = 'Modified';
          item.updatedFrom = 'inventory_hub';
          item.updatedAt = new Date();
          await item.save();
          updates.push(item);
        }
      }
    }

    res.json(updates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getInventory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  syncInventory,
  bulkUpdateInventory
};
