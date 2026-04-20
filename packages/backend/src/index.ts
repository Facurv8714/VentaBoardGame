import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Backend is running',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/v1/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'API v1 is ready',
    database: 'Schema available. Run migrations to initialize.',
  });
});

// TODO: Add routes here
// app.use('/api/v1/products', productRoutes);
// app.use('/api/v1/customers', customerRoutes);
// app.use('/api/v1/quotations', quotationRoutes);
// app.use('/api/v1/sales', salesRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Not Found',
    path: req.path,
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
  console.log(`📚 API prefix: /api/v1`);
  console.log(`🔍 Health check: http://localhost:${PORT}/health`);
});
