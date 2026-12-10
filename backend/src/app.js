import cors from 'cors';
import express from 'express';
import { getPool } from './data/db.js';
import authRoutes from './routes/auth.js';
import layananRoutes from './routes/layanan.js';
import pesananRoutes from './routes/pesanan.js';

export function createApp() {
  const app = express();
  const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

  app.use(
    cors({
      origin: allowedOrigin.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(express.json());

  app.get('/api/health', async (_req, res) => {
    try {
      const pool = await getPool();
      await pool.query('SELECT 1');
      res.json({ status: 'ok', database: 'connected' });
    } catch (err) {
      res.status(503).json({ status: 'error', database: 'disconnected', message: err.message });
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/layanan', layananRoutes);
  app.use('/api/pesanan', pesananRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  });

  return app;
}
