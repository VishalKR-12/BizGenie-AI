const express = require('express');
const router = express.Router();
const {
  getInvoices,
  getInvoiceById,
  createInvoice,
  saveInvoicesBulk,
  updateInvoice,
  deleteInvoice,
  getAnalytics,
  getInvoiceJson,
  getInvoiceCsv,
} = require('../controllers/invoiceController');

// Invoice CRUD
router.get('/', getInvoices);
router.get('/analytics', getAnalytics);
router.post('/save', saveInvoicesBulk);
router.get('/:id/json', getInvoiceJson);
router.get('/:id/csv', getInvoiceCsv);
router.get('/:id', getInvoiceById);
router.post('/', createInvoice);
router.put('/:id', updateInvoice);
router.delete('/:id', deleteInvoice);

module.exports = router;
