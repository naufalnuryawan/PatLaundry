import { Router } from 'express';
import { getDb } from '../data/db.js';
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

    const db = await getDb();
    const usersCollection = db.collection('users');

    const existing = await usersCollection.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email sudah terdaftar. Silakan masuk.' });
    }

    const sandiHash = hashPassword(sandi);
    const result = await usersCollection.insertOne({
      nama,
      email,
      sandiHash,
      role: 'pelanggan',
      createdAt: new Date(),
    });

    const safeUser = { 
      id: result.insertedId.toString(), 
      nama, 
      email, 
      role: 'pelanggan' 
    };
    const token = signToken(safeUser);
    setAuthCookie(res, token);
    return res.status(201).json({ user: safeUser, token });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    console.log('[LOGIN] Raw body:', req.body);
    const email = String(req.body?.email || '').trim().toLowerCase();
    const sandi = String(req.body?.sandi || '');
    
    console.log('[LOGIN] Attempt:', { email, sandiLength: sandi.length });

    if (!email || !sandi) {
      return res.status(400).json({ message: 'Email dan kata sandi wajib diisi.' });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');

    // Find user by email
    const found = await usersCollection.findOne({ email });
    console.log('[LOGIN] User found:', found ? 'Yes' : 'No');
    console.log('[LOGIN] User role:', found?.role);
    
    if (!found || !verifyPassword(sandi, found.sandiHash)) {
      console.log('[LOGIN] Failed:', found ? 'Wrong password' : 'User not found');
      return res.status(401).json({ message: 'Email atau kata sandi salah.' });
    }

    // Success - create user object
    const safeUser = { 
      id: found._id.toString(), 
      nama: found.nama, 
      email: found.email, 
      role: found.role || 'pelanggan'
    };
    
    const token = signToken(safeUser);
    setAuthCookie(res, token);
    console.log('[LOGIN] Login SUCCESS - role:', safeUser.role);
    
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
