/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import companyRoutes from './routes/company.routes';
import contactRoutes from './routes/contact.routes';
import dealRoutes from './routes/deal.routes';

// Load config dari .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Setup middleware: helmet buat security, cors buat akses antar origin
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Biar bisa baca json body dari request
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Daftarin semua route API di sini
app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/deals', dealRoutes);

// Health check doang, buat mastiin server jalan
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'DealFlow API is running' });
});

// Handler kalo ada error yang gak ketangkep
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Waduh, ada error nih:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Mulai dengerin port
app.listen(PORT, () => {
  console.log(`🚀 DealFlow API nyala di http://localhost:${PORT}`);
});

export default app;

