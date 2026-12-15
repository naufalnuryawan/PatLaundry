import { Router } from 'express';
import {
  haversineKm,
  hitungOngkir,
  STATUS,
  TOKO_KOORDINAT,
} from '../config/constants.js';
import { getDb, insertSeedPesanan, mapPesananRow } from '../data/db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

async function generateOrderNumber(db) {
  const year = new Date().getFullYear();
  let candidate = `LK-${year}-${String(Date.now()).slice(-4)}`;
  let suffix = 1;
  
  const pesananCollection = db.collection('pesanan');
  
  while (true) {
    const existing = await pesananCollection.findOne({ no: candidate });
    if (!existing) return candidate;
    
    const nextDigits = String((Number(String(Date.now()).slice(-4)) + suffix) % 10000).padStart(
      4,
      '0'
    );
    candidate = `LK-${year}-${nextDigits}`;
    suffix++;
  }
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const db = await getDb();
    const pesananCollection = db.collection('pesanan');

    if (req.user.role === 'admin') {
      const statusFilter = String(req.query.status || '').trim();
      const q = String(req.query.q || '').trim().toLowerCase();
      
      const rows = await pesananCollection.find({}).toArray();
      
      const list = rows
        .map(mapPesananRow)
        .filter(
          (p) =>
            (!statusFilter || p.status === statusFilter) &&
            (!q || (p.no + ' ' + p.nama).toLowerCase().includes(q))
        );
      
      return res.json(list);
    }

    const rows = await pesananCollection
      .find({ email: req.user.email })
      .toArray();
    
    return res.json(rows.map(mapPesananRow));
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || req.user.nama || '').trim();
    const wa = String(req.body?.wa || '').trim();
    const alamat = String(req.body?.alamat || '').trim();
    const catatan = String(req.body?.catatan || '').trim();
    const berat = Math.max(1, Number(req.body?.berat) || 0);
    const layananId = Number(req.body?.layananId);

    const rawLat = req.body?.lat;
    const rawLng = req.body?.lng;
    const hasCoords =
      rawLat !== undefined &&
      rawLng !== undefined &&
      rawLat !== null &&
      rawLng !== null &&
      Number.isFinite(Number(rawLat)) &&
      Number.isFinite(Number(rawLng));

    const lat = hasCoords ? Number(rawLat) : null;
    const lng = hasCoords ? Number(rawLng) : null;
    const jarakKm = hasCoords
      ? haversineKm(TOKO_KOORDINAT.lat, TOKO_KOORDINAT.lng, lat, lng)
      : 0;
    const ongkir = hasCoords ? hitungOngkir(jarakKm) : 0;

    if (!nama || !wa || !alamat) {
      return res.status(400).json({ message: 'Nama, nomor WhatsApp, dan alamat wajib diisi.' });
    }

    const db = await getDb();
    const layananCollection = db.collection('layanan');
    
    let selectedService = null;

    if (Number.isFinite(layananId)) {
      selectedService = await layananCollection.findOne({ _id: layananId });
    }

    if (!selectedService && req.body?.layanan) {
      selectedService = await layananCollection.findOne({ 
        nama: String(req.body.layanan) 
      });
    }

    if (!selectedService) {
      return res.status(400).json({ message: 'Layanan tidak valid.' });
    }

    const no = await generateOrderNumber(db);
    const total = Math.round(selectedService.harga * berat) + ongkir;
    const waktu = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });

    const pesananCollection = db.collection('pesanan');
    
    await pesananCollection.insertOne({
      no,
      email: req.user.email || '',
      nama,
      wa,
      layanan: selectedService.nama,
      harga: selectedService.harga,
      berat,
      total,
      estimasi: selectedService.estimasi || '-',
      antar: 'Jemput & Antar',
      alamat,
      catatan,
      kurir: '',
      beratAktual: null,
      totalAkhir: null,
      lunas: false,
      status: STATUS[0],
      waktu,
      lat,
      lng,
      jarakKm,
      ongkir,
      createdAt: new Date(),
    });

    const created = await pesananCollection.findOne({ no });
    return res.status(201).json(mapPesananRow(created));
  } catch (err) {
    return next(err);
  }
});

router.post('/reset', requireAdmin, async (_req, res, next) => {
  try {
    const db = await getDb();
    const pesananCollection = db.collection('pesanan');
    
    await pesananCollection.deleteMany({});
    await insertSeedPesanan(pesananCollection);

    const rows = await pesananCollection.find({}).toArray();
    return res.json(rows.map(mapPesananRow));
  } catch (err) {
    return next(err);
  }
});

router.get('/:no', requireAuth, async (req, res, next) => {
  try {
    const target = String(req.params.no || '').trim().toUpperCase();
    const db = await getDb();
    const pesananCollection = db.collection('pesanan');
    
    const doc = await pesananCollection.findOne({ 
      no: { $regex: new RegExp(`^${target}$`, 'i') } 
    });
    
    if (!doc) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }
    
    return res.json(mapPesananRow(doc));
  } catch (err) {
    return next(err);
  }
});

router.post('/:no/bayar-qris', requireAuth, async (req, res, next) => {
  try {
    const target = String(req.params.no || '').trim().toUpperCase();
    const db = await getDb();
    const pesananCollection = db.collection('pesanan');
    
    const doc = await pesananCollection.findOne({ 
      no: { $regex: new RegExp(`^${target}$`, 'i') } 
    });
    
    if (!doc) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    if (req.user.role !== 'admin' && doc.email && doc.email !== req.user.email) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke pesanan ini.' });
    }

    const p = mapPesananRow(doc);
    if (!p.beratAktual) {
      return res.status(400).json({ message: 'Cucian belum ditimbang oleh admin.' });
    }

    await pesananCollection.updateOne(
      { _id: doc._id },
      { $set: { lunas: true } }
    );
    
    p.lunas = true;
    return res.json(p);
  } catch (err) {
    return next(err);
  }
});

router.patch('/:no', requireAdmin, async (req, res, next) => {
  try {
    const target = String(req.params.no || '').trim().toUpperCase();
    const db = await getDb();
    const pesananCollection = db.collection('pesanan');
    
    const doc = await pesananCollection.findOne({ 
      no: { $regex: new RegExp(`^${target}$`, 'i') } 
    });
    
    if (!doc) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    const p = mapPesananRow(doc);
    const updates = {};

    if (req.body?.kurir !== undefined) {
      p.kurir = String(req.body.kurir);
      updates.kurir = p.kurir;
    }
    
    if (req.body?.status !== undefined) {
      if (!STATUS.includes(req.body.status)) {
        return res.status(400).json({ message: 'Status pesanan tidak valid.' });
      }
      p.status = req.body.status;
      updates.status = p.status;
    }
    
    if (req.body?.beratAktual !== undefined) {
      const b = parseFloat(req.body.beratAktual);
      if (Number.isFinite(b) && b > 0) {
        const hargaPerKg = p.harga || (p.total - (p.ongkir || 0)) / p.berat;
        p.beratAktual = b;
        p.totalAkhir = Math.round(hargaPerKg * b) + (p.ongkir || 0);
        updates.beratAktual = p.beratAktual;
        updates.totalAkhir = p.totalAkhir;
      } else {
        p.beratAktual = null;
        p.totalAkhir = null;
        p.lunas = false;
        updates.beratAktual = null;
        updates.totalAkhir = null;
        updates.lunas = false;
      }
    }
    
    if (req.body?.lunas !== undefined) {
      if (!p.beratAktual && req.body.lunas) {
        return res
          .status(400)
          .json({ message: 'Isi berat aktual terlebih dahulu sebelum menandai lunas.' });
      }
      p.lunas = Boolean(req.body.lunas);
      updates.lunas = p.lunas;
    }

    if (Object.keys(updates).length > 0) {
      await pesananCollection.updateOne(
        { _id: doc._id },
        { $set: updates }
      );
    }

    return res.json(p);
  } catch (err) {
    return next(err);
  }
});

export default router;
