const mongoose = require('mongoose');

const inventoryActivitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  isDemo: {
    type: Boolean,
    default: false,
    index: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String, // e.g. 'add', 'update', 'delete', 'stock', 'price'
    default: 'update',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

inventoryActivitySchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('InventoryActivity', inventoryActivitySchema);
