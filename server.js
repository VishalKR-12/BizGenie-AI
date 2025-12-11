require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const apiRoutes = require('./server/routes/apiRoutes');
const authRoutes = require('./server/routes/authRoutes');
const invoiceRoutes = require('./server/routes/invoiceRoutes');
const inventoryRoutes = require('./server/routes/inventoryRoutes');
const demoRoutes = require('./server/routes/demoRoutes');
const dashboardRoutes = require('./server/routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api', apiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/demo', demoRoutes);

// Health Check
app.get('/', (req, res) => {
  res.send({ status: 'active', message: 'BizGenie-AI Backend Running' });
});

// Start Server with optional Mongo connection
const start = async () => {
  try {
    if (process.env.MONGO_URI) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('MongoDB connected');
    } else {
      console.warn('MONGO_URI is not set. Auth routes will not persist data.');
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
};

start();
