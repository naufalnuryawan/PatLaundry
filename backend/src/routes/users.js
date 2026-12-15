import { Router } from 'express';
import { getDb } from '../data/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { hashPassword } from '../utils/password.js';
import { ObjectId } from 'mongodb';

const router = Router();
const VALID_ROLES = ['admin', 'pelanggan'];

function toSafeUser(user) {
  return {
    id: user._id.toString(),
    nama: user.nama,
    email: user.email,
    role: user.role || 'pelanggan',
    createdAt: user.createdAt,
  };
}

// Get all users (admin only)
router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const db = await getDb();
    const usersCollection = db.collection('users');

    const users = await usersCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return res.json(users.map(toSafeUser));
  } catch (err) {
    return next(err);
  }
});

// Create user or admin (admin only, does not touch admin session cookie)
router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const sandi = String(req.body?.sandi ?? req.body?.password ?? '');
    const role = String(req.body?.role || 'pelanggan').trim().toLowerCase();

    if (!nama || !email) {
      return res.status(400).json({ message: 'Nama dan email wajib diisi.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Format email tidak valid.' });
    }
    if (sandi.length < 6) {
      return res.status(400).json({ message: 'Password minimal 6 karakter.' });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Role harus "admin" atau "pelanggan".' });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');

    const existing = await usersCollection.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }

    const sandiHash = hashPassword(sandi);
    const createdAt = new Date();
    const result = await usersCollection.insertOne({
      nama,
      email,
      sandiHash,
      role,
      createdAt,
    });

    return res.status(201).json({
      id: result.insertedId.toString(),
      nama,
      email,
      role,
      createdAt,
    });
  } catch (err) {
    return next(err);
  }
});

// Update user details (admin only)
router.patch('/:id', requireAdmin, async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (!ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'ID user tidak valid.' });
    }

    const nama = String(req.body?.nama || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const role = req.body?.role ? String(req.body.role).trim().toLowerCase() : undefined;

    if (!nama || !email) {
      return res.status(400).json({ message: 'Nama dan email wajib diisi.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Format email tidak valid.' });
    }
    if (role !== undefined && !VALID_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Role harus "admin" atau "pelanggan".' });
    }
    if (req.user.id === userId && role && role !== 'admin') {
      return res.status(400).json({ message: 'Tidak bisa mengubah role akun sendiri.' });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');
    const objectId = new ObjectId(userId);

    const existingUser = await usersCollection.findOne({ _id: objectId });
    if (!existingUser) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }

    const emailConflict = await usersCollection.findOne({
      email,
      _id: { $ne: objectId },
    });
    if (emailConflict) {
      return res.status(409).json({ message: 'Email sudah digunakan oleh user lain.' });
    }

    const updates = {
      nama,
      email,
      ...(role ? { role } : {}),
    };

    await usersCollection.updateOne({ _id: objectId }, { $set: updates });
    const updated = await usersCollection.findOne({ _id: objectId });

    return res.json(toSafeUser(updated));
  } catch (err) {
    return next(err);
  }
});

// Update user role (admin only)
router.patch('/:id/role', requireAdmin, async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (!ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'ID user tidak valid.' });
    }

    const newRole = req.body?.role;
    if (!VALID_ROLES.includes(newRole)) {
      return res.status(400).json({ message: 'Role harus "admin" atau "pelanggan".' });
    }
    if (req.user.id === userId && newRole !== 'admin') {
      return res.status(400).json({ message: 'Tidak bisa mengubah role akun sendiri.' });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');
    const objectId = new ObjectId(userId);

    const result = await usersCollection.updateOne(
      { _id: objectId },
      { $set: { role: newRole } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }

    const updated = await usersCollection.findOne({ _id: objectId });
    return res.json(toSafeUser(updated));
  } catch (err) {
    return next(err);
  }
});

// Update user password (admin only)
router.patch('/:id/password', requireAdmin, async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (!ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'ID user tidak valid.' });
    }

    const newPassword = String(req.body?.password ?? req.body?.sandi ?? '');
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password minimal 6 karakter.' });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');
    const objectId = new ObjectId(userId);

    const sandiHash = hashPassword(newPassword);

    const result = await usersCollection.updateOne(
      { _id: objectId },
      { $set: { sandiHash } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }

    return res.json({ message: 'Password berhasil diubah.' });
  } catch (err) {
    return next(err);
  }
});

// Delete user (admin only)
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (!ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'ID user tidak valid.' });
    }

    // Prevent deleting yourself
    if (req.user.id === userId) {
      return res.status(400).json({ message: 'Tidak bisa menghapus akun sendiri.' });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');

    const result = await usersCollection.deleteOne({ _id: new ObjectId(userId) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }

    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;
