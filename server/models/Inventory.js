const mongoose = require('mongoose');

const inventoryItemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  isDemo: {
    type: Boolean,
    default: false,
    index: true
  },
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'General'
  },
  quantity: {
    type: Number,
    required: true,
    default: 0
  },
  unit: {
    type: String,
    default: 'pcs'
  },
  status: {
    type: String,
    enum: ['In Stock', 'Low Stock', 'Out of Stock'],
    default: 'In Stock'
  },
  lastUpdated: {
    type: String,
    default: 'Just Added'
  },
  updatedFrom: {
    type: String,
    enum: ['inventory_hub', 'invoice_sync', 'bulk_update', 'manual'],
    default: 'manual'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
inventoryItemSchema.index({ userId: 1, name: 1 });
inventoryItemSchema.index({ userId: 1, isDemo: 1 });

// Update timestamp and status on save
inventoryItemSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Auto-update status based on quantity
  if (this.quantity === 0) {
    this.status = 'Out of Stock';
  } else if (this.quantity <= 10) {
    this.status = 'Low Stock';
  } else {
    this.status = 'In Stock';
  }
  
  next();
});

module.exports = mongoose.model('InventoryItem', inventoryItemSchema);
