import { Router } from 'express';
import { getPool } from '../data/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT id, nama, harga, estimasi FROM layanan ORDER BY id ASC');
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || '').trim();
    const harga = Number(req.body?.harga);
    const estimasi = String(req.body?.estimasi || '').trim() || '-';

    if (!nama || !Number.isFinite(harga) || harga < 0) {
      return res.status(400).json({ message: 'Nama dan harga layanan harus valid.' });
    }

    const pool = await getPool();
    const [result] = await pool.execute(
      'INSERT INTO layanan (nama, harga, estimasi) VALUES (?, ?, ?)',
      [nama, Math.round(harga), estimasi]
    );

    return res.status(201).json({
      id: result.insertId,
      nama,
      harga: Math.round(harga),
      estimasi,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const pool = await getPool();
    const [rows] = await pool.execute('SELECT id, nama, harga, estimasi FROM layanan WHERE id = ?', [
      id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    }

    const current = { ...rows[0] };
    if (req.body?.nama !== undefined) {
      const nama = String(req.body.nama).trim();
      if (!nama) return res.status(400).json({ message: 'Nama layanan tidak boleh kosong.' });
      current.nama = nama;
    }
    if (req.body?.harga !== undefined) {
      const harga = Number(req.body.harga);
      current.harga = Number.isFinite(harga) ? Math.max(0, Math.round(harga)) : 0;
    }
    if (req.body?.estimasi !== undefined) {
      current.estimasi = String(req.body.estimasi).trim() || '-';
    }

    await pool.execute('UPDATE layanan SET nama = ?, harga = ?, estimasi = ? WHERE id = ?', [
      current.nama,
      current.harga,
      current.estimasi,
      id,
    ]);

    return res.json(current);
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const pool = await getPool();
    const [result] = await pool.execute('DELETE FROM layanan WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    }
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;
