const Invoice = require('../models/Invoice');
const InventoryItem = require('../models/Inventory');
const { DEMO_INVOICES, DEMO_INVENTORY } = require('../utils/demoData');

// @desc    Seed demo data for demo account
// @route   POST /api/demo/seed
// @access  Private
const seedDemoData = async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Check if demo data already exists
    const existingInvoices = await Invoice.countDocuments({ userId, isDemo: true });
    
    if (existingInvoices > 0) {
      return res.json({ 
        message: 'Demo data already exists',
        seeded: false
      });
    }

    // Seed demo invoices
    const invoices = await Invoice.insertMany(
      DEMO_INVOICES.map(invoice => ({
        ...invoice,
        userId,
        isDemo: true
      }))
    );

    // Seed demo inventory
    const inventory = await InventoryItem.insertMany(
      DEMO_INVENTORY.map(item => ({
        ...item,
        userId,
        isDemo: true
      }))
    );

    res.json({
      message: 'Demo data seeded successfully',
      seeded: true,
      invoiceCount: invoices.length,
      inventoryCount: inventory.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Clear demo data for user
// @route   DELETE /api/demo/clear
// @access  Private
const clearDemoData = async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Delete only demo-marked data
    const deletedInvoices = await Invoice.deleteMany({ userId, isDemo: true });
    const deletedInventory = await InventoryItem.deleteMany({ userId, isDemo: true });

    res.json({
      message: 'Demo data cleared successfully',
      deletedInvoices: deletedInvoices.deletedCount,
      deletedInventory: deletedInventory.deletedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset demo data (clear and reseed)
// @route   POST /api/demo/reset
// @access  Private
const resetDemoData = async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Clear existing demo data
    await Invoice.deleteMany({ userId, isDemo: true });
    await InventoryItem.deleteMany({ userId, isDemo: true });

    // Reseed demo data
    const invoices = await Invoice.insertMany(
      DEMO_INVOICES.map(invoice => ({
        ...invoice,
        userId,
        isDemo: true
      }))
    );

    const inventory = await InventoryItem.insertMany(
      DEMO_INVENTORY.map(item => ({
        ...item,
        userId,
        isDemo: true
      }))
    );

    res.json({
      message: 'Demo data reset successfully',
      invoiceCount: invoices.length,
      inventoryCount: inventory.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  seedDemoData,
  clearDemoData,
  resetDemoData
};
