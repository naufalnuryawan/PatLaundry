import { Router } from 'express';
import {
  haversineKm,
  hitungOngkir,
  STATUS,
  TOKO_KOORDINAT,
} from '../config/constants.js';
import { getPool, insertSeedPesanan, mapPesananRow } from '../data/db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

async function generateOrderNumber(pool) {
  const year = new Date().getFullYear();
  let candidate = `LK-${year}-${String(Date.now()).slice(-4)}`;
  let suffix = 1;
  while (true) {
    const [rows] = await pool.execute('SELECT id FROM pesanan WHERE no = ? LIMIT 1', [candidate]);
    if (rows.length === 0) return candidate;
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
    const pool = await getPool();
    if (req.user.role === 'admin') {
      const statusFilter = String(req.query.status || '').trim();
      const q = String(req.query.q || '').trim().toLowerCase();
      const [rows] = await pool.query('SELECT * FROM pesanan ORDER BY id ASC');
      const list = rows
        .map(mapPesananRow)
        .filter(
          (p) =>
            (!statusFilter || p.status === statusFilter) &&
            (!q || (p.no + ' ' + p.nama).toLowerCase().includes(q))
        );
      return res.json(list);
    }

    const [rows] = await pool.execute(
      'SELECT * FROM pesanan WHERE email = ? ORDER BY id ASC',
      [req.user.email]
    );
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

    const pool = await getPool();
    let [svcRows] = Number.isFinite(layananId)
      ? await pool.execute('SELECT id, nama, harga, estimasi FROM layanan WHERE id = ? LIMIT 1', [
          layananId,
        ])
      : [[]];

    if (svcRows.length === 0 && req.body?.layanan) {
      [svcRows] = await pool.execute(
        'SELECT id, nama, harga, estimasi FROM layanan WHERE nama = ? LIMIT 1',
        [String(req.body.layanan)]
      );
    }

    const selectedService = svcRows[0];
    if (!selectedService) {
      return res.status(400).json({ message: 'Layanan tidak valid.' });
    }

    const no = await generateOrderNumber(pool);
    const total = Math.round(selectedService.harga * berat) + ongkir;
    const waktu = new Date().toLocaleString('id-ID');

    await pool.execute(
      `INSERT INTO pesanan
        (no, email, nama, wa, layanan, harga, berat, total, estimasi, antar, alamat, catatan, kurir, berat_aktual, total_akhir, lunas, status, waktu, lat, lng, jarak_km, ongkir)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        no,
        req.user.email || '',
        nama,
        wa,
        selectedService.nama,
        selectedService.harga,
        berat,
        total,
        selectedService.estimasi || '-',
        'Jemput & Antar',
        alamat,
        catatan,
        '',
        null,
        null,
        0,
        STATUS[0],
        waktu,
        lat,
        lng,
        jarakKm,
        ongkir,
      ]
    );

    const [createdRows] = await pool.execute('SELECT * FROM pesanan WHERE no = ? LIMIT 1', [no]);
    return res.status(201).json(mapPesananRow(createdRows[0]));
  } catch (err) {
    return next(err);
  }
});

router.post('/reset', requireAdmin, async (_req, res, next) => {
  try {
    const pool = await getPool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM pesanan');
      await insertSeedPesanan(conn);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    const [rows] = await pool.query('SELECT * FROM pesanan ORDER BY id ASC');
    return res.json(rows.map(mapPesananRow));
  } catch (err) {
    return next(err);
  }
});

router.get('/:no', requireAuth, async (req, res, next) => {
  try {
    const target = String(req.params.no || '').trim().toUpperCase();
    const pool = await getPool();
    const [rows] = await pool.execute('SELECT * FROM pesanan WHERE UPPER(no) = ? LIMIT 1', [
      target,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }
    return res.json(mapPesananRow(rows[0]));
  } catch (err) {
    return next(err);
  }
});

router.post('/:no/bayar-qris', requireAuth, async (req, res, next) => {
  try {
    const target = String(req.params.no || '').trim().toUpperCase();
    const pool = await getPool();
    const [rows] = await pool.execute('SELECT * FROM pesanan WHERE UPPER(no) = ? LIMIT 1', [
      target,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    const row = rows[0];
    if (req.user.role !== 'admin' && row.email && row.email !== req.user.email) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke pesanan ini.' });
    }

    const p = mapPesananRow(row);
    if (!p.beratAktual) {
      return res.status(400).json({ message: 'Cucian belum ditimbang oleh admin.' });
    }

    await pool.execute('UPDATE pesanan SET lunas = 1 WHERE id = ?', [row.id]);
    p.lunas = true;
    return res.json(p);
  } catch (err) {
    return next(err);
  }
});

router.patch('/:no', requireAdmin, async (req, res, next) => {
  try {
    const target = String(req.params.no || '').trim().toUpperCase();
    const pool = await getPool();
    const [rows] = await pool.execute('SELECT * FROM pesanan WHERE UPPER(no) = ? LIMIT 1', [
      target,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    const p = mapPesananRow(rows[0]);

    if (req.body?.kurir !== undefined) {
      p.kurir = String(req.body.kurir);
    }
    if (req.body?.status !== undefined) {
      if (!STATUS.includes(req.body.status)) {
        return res.status(400).json({ message: 'Status pesanan tidak valid.' });
      }
      p.status = req.body.status;
    }
    if (req.body?.beratAktual !== undefined) {
      const b = parseFloat(req.body.beratAktual);
      if (Number.isFinite(b) && b > 0) {
        const hargaPerKg = p.harga || (p.total - (p.ongkir || 0)) / p.berat;
        p.beratAktual = b;
        p.totalAkhir = Math.round(hargaPerKg * b) + (p.ongkir || 0);
      } else {
        p.beratAktual = null;
        p.totalAkhir = null;
        p.lunas = false;
      }
    }
    if (req.body?.lunas !== undefined) {
      if (!p.beratAktual && req.body.lunas) {
        return res
          .status(400)
          .json({ message: 'Isi berat aktual terlebih dahulu sebelum menandai lunas.' });
      }
      p.lunas = Boolean(req.body.lunas);
    }

    await pool.execute(
      `UPDATE pesanan
       SET kurir = ?, status = ?, berat_aktual = ?, total_akhir = ?, lunas = ?
       WHERE id = ?`,
      [p.kurir, p.status, p.beratAktual, p.totalAkhir, p.lunas ? 1 : 0, rows[0].id]
    );

    return res.json(p);
  } catch (err) {
    return next(err);
  }
});

export default router;
