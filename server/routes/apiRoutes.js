const express = require('express');
const router = express.Router();
const { generateResponse } = require('../controllers/geminiController');

// Main AI Endpoint
router.post('/generate', generateResponse);

module.exports = router;
