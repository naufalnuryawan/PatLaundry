import cors from 'cors';
import express from 'express';
import { getDb } from './data/db.js';
import authRoutes from './routes/auth.js';
import layananRoutes from './routes/layanan.js';
import pesananRoutes from './routes/pesanan.js';
import usersRoutes from './routes/users.js';

export function createApp() {
  const app = express();
  const normalizeOrigin = (val) => String(val || '').trim().replace(/\/+$/, '');
  const configured = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);
  if (process.env.VERCEL_URL) {
    configured.push(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_BRANCH_URL) {
    configured.push(`https://${process.env.VERCEL_BRANCH_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    configured.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const cleanOrigin = normalizeOrigin(origin);
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      const sameOriginHttps = host ? `https://${host}` : '';
      const sameOriginHttp = host ? `http://${host}` : '';

      const allowed =
        !cleanOrigin ||
        configured.includes('*') ||
        configured.includes(cleanOrigin) ||
        cleanOrigin === sameOriginHttps ||
        cleanOrigin === sameOriginHttp ||
        (process.env.VERCEL === '1' && cleanOrigin.endsWith('.vercel.app'));

      callback(null, {
        origin: allowed,
        credentials: true,
      });
    })
  );
  app.use(express.json());

  app.get('/', (_req, res) => {
    res.json({ status: 'ok', service: 'PatLaundry API' });
  });

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    next();
  });

  app.get('/api/health', async (_req, res) => {
    try {
      const db = await getDb();
      // Ping database
      await db.admin().ping();
      res.json({ status: 'ok', database: 'connected' });
    } catch (err) {
      res.status(503).json({ status: 'error', database: 'disconnected', message: err.message });
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/layanan', layananRoutes);
  app.use('/api/pesanan', pesananRoutes);
  app.use('/api/users', usersRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  });

  return app;
}
