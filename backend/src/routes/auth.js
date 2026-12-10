import { Router } from 'express';
import { getPool } from '../data/db.js';
import {
  clearAuthCookie,
  getTokenFromRequest,
  setAuthCookie,
  signToken,
  verifyToken,
} from '../middleware/auth.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const sandi = String(req.body?.sandi || '');

    if (!nama || !email) {
      return res.status(400).json({ message: 'Nama dan email wajib diisi.' });
    }
    if (sandi.length < 6) {
      return res.status(400).json({ message: 'Kata sandi minimal 6 karakter.' });
    }

    const pool = await getPool();
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email sudah terdaftar. Silakan masuk.' });
    }

    const sandiHash = hashPassword(sandi);
    const [result] = await pool.execute(
      'INSERT INTO users (nama, email, sandi_hash) VALUES (?, ?, ?)',
      [nama, email, sandiHash]
    );

    const safeUser = { id: result.insertId, nama, email, role: 'pelanggan' };
    const token = signToken(safeUser);
    setAuthCookie(res, token);
    return res.status(201).json({ user: safeUser, token });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const role = req.body?.role === 'admin' ? 'admin' : 'pelanggan';
    const email = String(req.body?.email || '').trim().toLowerCase();
    const sandi = String(req.body?.sandi || '');

    if (role === 'admin') {
      const adminEmail = (process.env.ADMIN_EMAIL || 'admin@laundryku.com').toLowerCase();
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
      if (email === adminEmail && sandi === adminPassword) {
        const adminUser = { id: 0, nama: 'Admin', email: adminEmail, role: 'admin' };
        const token = signToken(adminUser);
        setAuthCookie(res, token);
        return res.json({ user: adminUser, token });
      }
      return res.status(401).json({ message: 'Email atau kata sandi admin salah.' });
    }

    const pool = await getPool();
    const [rows] = await pool.execute(
      'SELECT id, nama, email, sandi_hash FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    const found = rows[0];
    if (!found || !verifyPassword(sandi, found.sandi_hash)) {
      return res.status(401).json({ message: 'Email atau kata sandi salah.' });
    }

    const safeUser = { id: found.id, nama: found.nama, email: found.email, role: 'pelanggan' };
    const token = signToken(safeUser);
    setAuthCookie(res, token);
    return res.json({ user: safeUser, token });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.status(204).end();
});

router.get('/me', (req, res) => {
  const token = getTokenFromRequest(req);
  if (!token) {
    return res.json({ user: null });
  }
  try {
    const user = verifyToken(token);
    return res.json({ user });
  } catch {
    clearAuthCookie(res);
    return res.json({ user: null });
  }
});

export default router;
