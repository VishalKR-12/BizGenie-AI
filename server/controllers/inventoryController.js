const InventoryItem = require('../models/Inventory');
const Invoice = require('../models/Invoice');
const InventoryActivity = require('../models/InventoryActivity');

// Helper: log inventory activity (non-blocking best-effort)
const logActivity = async ({ userId, isDemo = false, message, type }) => {
  try {
    await InventoryActivity.create({ userId, isDemo, message, type });
  } catch (e) {
    console.warn('Failed to log inventory activity:', e.message);
  }
};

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

    // Log activity per created item
    for (const created of createdItems) {
      await logActivity({
        userId,
        isDemo,
        type: 'add',
        message: `Added ${created.quantity} ${created.unit} of ${created.name}`
      });
    }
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

    const previousQuantity = item.quantity;
    const previousPrice = item.price; // may be undefined

    Object.assign(item, req.body);
    item.lastUpdated = 'Modified';
    item.updatedFrom = 'inventory_hub';
    item.updatedAt = new Date();
    await item.save();

    // Build a human-readable message
    let message = `Updated ${item.name}`;
    if (typeof previousQuantity === 'number' && typeof item.quantity === 'number' && previousQuantity !== item.quantity) {
      const diff = item.quantity - previousQuantity;
      const sign = diff > 0 ? '+' : '';
      message += ` (qty ${sign}${diff} → ${item.quantity} ${item.unit})`;
    }
    if (typeof previousPrice === 'number' && typeof item.price === 'number' && previousPrice !== item.price) {
      message += `, price ${previousPrice} → ${item.price}`;
    }

    await logActivity({
      userId: item.userId,
      isDemo: item.isDemo,
      type: 'update',
      message
    });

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
    const { userId, isDemo, name, quantity, unit } = item;

    await item.deleteOne();

    await logActivity({
      userId,
      isDemo,
      type: 'delete',
      message: `Deleted item ${name} (${quantity} ${unit})`
    });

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
            await logActivity({
              userId,
              isDemo: existingItem.isDemo,
              type: 'stock',
              message: `${action === 'increase' ? 'Restocked' : 'Reduced'} ${item.qty} ${existingItem.unit} of ${existingItem.name} from invoice sync`
            });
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
            await logActivity({
              userId,
              isDemo: invoice.isDemo || false,
              type: 'add',
              message: `Auto-created ${newItem.quantity} ${newItem.unit} of ${newItem.name} from invoice sync`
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
          const prevQty = item.quantity;
          const prevPrice = item.price;

          Object.assign(item, itemData);
          item.lastUpdated = 'Modified';
          item.updatedFrom = 'inventory_hub';
          item.updatedAt = new Date();
          await item.save();
          updates.push(item);

          let message = `Bulk updated ${item.name}`;
          if (typeof prevQty === 'number' && typeof item.quantity === 'number' && prevQty !== item.quantity) {
            const diff = item.quantity - prevQty;
            const sign = diff > 0 ? '+' : '';
            message += ` (qty ${sign}${diff} → ${item.quantity} ${item.unit})`;
          }
          if (typeof prevPrice === 'number' && typeof item.price === 'number' && prevPrice !== item.price) {
            message += `, price ${prevPrice} → ${item.price}`;
          }

          await logActivity({
            userId,
            isDemo: item.isDemo,
            type: 'update',
            message
          });
        }
      }
    }

    res.json(updates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get inventory stats for dashboard
// @route   GET /api/inventory/stats
// @access  Private
const getInventoryStats = async (req, res) => {
  try {
    const { userId, isDemo } = req.query;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const match = { userId };
    if (typeof isDemo !== 'undefined') {
      match.isDemo = isDemo === 'true';
    }

    const items = await InventoryItem.find(match);

    // Stock levels for charts
    const stockLevels = items.map(item => ({
      name: item.name,
      quantity: item.quantity,
      status: item.status,
      category: item.category,
    }));

    // Category distribution
    const categoryMap = {};
    for (const item of items) {
      categoryMap[item.category] = (categoryMap[item.category] || 0) + item.quantity;
    }
    const categoryDistribution = Object.entries(categoryMap).map(([category, quantity]) => ({
      category,
      quantity,
    }));

    // Low stock alerts
    const lowStockAlerts = items
      .filter(item => item.status === 'Low Stock' || item.status === 'Out of Stock')
      .map(item => `Low stock: ${item.name} (${item.quantity} ${item.unit} left)`);

    // Simple monthly trend using createdAt
    const monthlyMap = {};
    for (const item of items) {
      const d = item.createdAt || item.updatedAt || new Date();
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + item.quantity;
    }
    const monthlyTrend = Object.entries(monthlyMap).map(([month, totalQty]) => ({
      month,
      totalQty,
    }));

    res.json({
      stockLevels,
      categoryDistribution,
      lowStockAlerts,
      monthlyTrend,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recent inventory activity
// @route   GET /api/inventory/activity
// @access  Private
const getInventoryActivity = async (req, res) => {
  try {
    const { userId, isDemo, limit = 10 } = req.query;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const match = { userId };
    if (typeof isDemo !== 'undefined') {
      match.isDemo = isDemo === 'true';
    }

    const activities = await InventoryActivity.find(match)
      .sort({ createdAt: -1 })
      .limit(Number(limit));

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

module.exports = {
  getInventory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  syncInventory,
  bulkUpdateInventory,
  getInventoryStats,
  getInventoryActivity,
};
