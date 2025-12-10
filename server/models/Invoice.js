const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  s_no: { type: mongoose.Schema.Types.Mixed },
  date: String,
  description: String,
  hsn_sac: String,
  qty: Number,
  rate: Number,
  amount: Number
});

const invoiceSchema = new mongoose.Schema({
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
  invoice_meta: {
    document_type: String,
    language: String,
    source_quality: String,
    extraction_source: String,
    extraction_confidence: Number
  },
  supplier: {
    name: String,
    address: String,
    gstin: String,
    phone: String
  },
  customer: {
    name: String,
    address: String,
    gstin: String
  },
  invoice_details: {
    invoice_no: String,
    date: String,
    place_of_supply: String
  },
  items: [invoiceItemSchema],
  tax_summary: {
    subtotal: Number,
    sgst_rate: Number,
    cgst_rate: Number,
    sgst_amount: Number,
    cgst_amount: Number,
    total: Number,
    amount_in_words: String
  },
  insights: {
    classification: String,
    is_tax_correct: String,
    calculation_mismatch_notes: String,
    inventory_updates: [{
      item: String,
      action: String,
      quantity: Number
    }],
    business_advice: String
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
invoiceSchema.index({ userId: 1, createdAt: -1 });
invoiceSchema.index({ userId: 1, isDemo: 1 });

// Update timestamp on save
invoiceSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);
