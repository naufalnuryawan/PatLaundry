import { Router } from 'express';
import { getDb } from '../data/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const db = await getDb();
    const layananCollection = db.collection('layanan');
    
    const rows = await layananCollection
      .find({})
      .sort({ _id: 1 })
      .toArray();

    const result = rows.map((doc) => ({
      id: doc._id,
      nama: doc.nama,
      harga: doc.harga,
      estimasi: doc.estimasi,
    }));

    return res.json(result);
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

    const db = await getDb();
    const layananCollection = db.collection('layanan');

    // Get next ID (auto-increment simulation)
    const lastDoc = await layananCollection
      .find({})
      .sort({ _id: -1 })
      .limit(1)
      .toArray();
    
    const nextId = lastDoc.length > 0 ? lastDoc[0]._id + 1 : 1;

    const result = await layananCollection.insertOne({
      _id: nextId,
      nama,
      harga: Math.round(harga),
      estimasi,
      createdAt: new Date(),
    });

    return res.status(201).json({
      id: result.insertedId,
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
    const db = await getDb();
    const layananCollection = db.collection('layanan');

    const doc = await layananCollection.findOne({ _id: id });
    if (!doc) {
      return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    }

    const updates = {};
    
    if (req.body?.nama !== undefined) {
      const nama = String(req.body.nama).trim();
      if (!nama) {
        return res.status(400).json({ message: 'Nama layanan tidak boleh kosong.' });
      }
      updates.nama = nama;
    }
    
    if (req.body?.harga !== undefined) {
      const harga = Number(req.body.harga);
      updates.harga = Number.isFinite(harga) ? Math.max(0, Math.round(harga)) : 0;
    }
    
    if (req.body?.estimasi !== undefined) {
      updates.estimasi = String(req.body.estimasi).trim() || '-';
    }

    if (Object.keys(updates).length > 0) {
      await layananCollection.updateOne({ _id: id }, { $set: updates });
    }

    const updated = await layananCollection.findOne({ _id: id });
    
    return res.json({
      id: updated._id,
      nama: updated.nama,
      harga: updated.harga,
      estimasi: updated.estimasi,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const db = await getDb();
    const layananCollection = db.collection('layanan');

    const result = await layananCollection.deleteOne({ _id: id });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
    }
    
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;
