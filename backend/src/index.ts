import 'express-async-errors'; // Must be imported before routes to handle async errors
import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import adminRoutes from './modules/admin/routes/admin.routes';
import mobileRoutes from './modules/mobile/routes/mobile.routes';
import { errorHandler } from './shared';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Entitlements API is running' });
});

app.get('/api', (req: Request, res: Response) => {
  res.json({ message: 'Welcome to Entitlements API' });
});

// Admin routes
app.use('/api', adminRoutes);

// Mobile routes
app.use('/api/mobile', mobileRoutes);

// Global error handler (must be after all routes)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📋 Admin API: http://localhost:${PORT}/api/admin`);
  console.log(`📱 Mobile API: http://localhost:${PORT}/api/mobile/entitlements/:userId`);
});
