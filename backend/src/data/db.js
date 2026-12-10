import mysql from 'mysql2/promise';
import { SEED_LAYANAN, SEED_PESANAN } from '../config/constants.js';

let pool = null;
let initPromise = null;

function getDbConfig() {
  const sslEnabled = process.env.DB_SSL === 'true';
  const ssl = sslEnabled
    ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true' }
    : undefined;

  if (process.env.DATABASE_URL) {
    const parsed = new URL(process.env.DATABASE_URL);
    return {
      host: parsed.hostname,
      port: Number(parsed.port) || 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, '') || 'patlaundry',
      ssl,
    };
  }

  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'patlaundry',
    ssl,
  };
}

export function mapPesananRow(row) {
  if (!row) return null;
  return {
    no: row.no,
    email: row.email || '',
    nama: row.nama,
    wa: row.wa || '',
    layanan: row.layanan,
    harga: Number(row.harga),
    berat: Number(row.berat),
    total: Number(row.total),
    estimasi: row.estimasi || '-',
    antar: row.antar || 'Jemput & Antar',
    alamat: row.alamat,
    catatan: row.catatan || '',
    kurir: row.kurir || '',
    beratAktual: row.berat_aktual != null ? Number(row.berat_aktual) : null,
    totalAkhir: row.total_akhir != null ? Number(row.total_akhir) : null,
    lunas: Boolean(row.lunas),
    status: row.status,
    waktu: row.waktu || '',
    lat: row.lat != null ? Number(row.lat) : null,
    lng: row.lng != null ? Number(row.lng) : null,
    jarakKm: row.jarak_km != null ? Number(row.jarak_km) : 0,
    ongkir: row.ongkir != null ? Number(row.ongkir) : 0,
  };
}

export async function insertSeedPesanan(conn) {
  for (const p of SEED_PESANAN) {
    await conn.execute(
      `INSERT INTO pesanan
        (no, email, nama, wa, layanan, harga, berat, total, estimasi, antar, alamat, catatan, kurir, berat_aktual, total_akhir, lunas, status, waktu, lat, lng, jarak_km, ongkir)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.no,
        p.email || '',
        p.nama,
        p.wa || '',
        p.layanan,
        p.harga,
        p.berat,
        p.total,
        p.estimasi || '-',
        p.antar || 'Jemput & Antar',
        p.alamat,
        p.catatan || '',
        p.kurir || '',
        p.beratAktual ?? null,
        p.totalAkhir ?? null,
        p.lunas ? 1 : 0,
        p.status,
        p.waktu || '',
        p.lat ?? null,
        p.lng ?? null,
        p.jarakKm ?? 0,
        p.ongkir ?? 0,
      ]
    );
  }
}

async function ensurePesananColumns(conn, dbName) {
  const [cols] = await conn.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'pesanan'`,
    [dbName]
  );
  const existing = new Set(cols.map((c) => c.COLUMN_NAME));
  const additions = [
    ['lat', 'DECIMAL(10, 7) NULL'],
    ['lng', 'DECIMAL(10, 7) NULL'],
    ['jarak_km', 'DECIMAL(10, 2) NULL'],
    ['ongkir', 'INT NOT NULL DEFAULT 0'],
  ];
  for (const [col, def] of additions) {
    if (!existing.has(col)) {
      await conn.query(`ALTER TABLE pesanan ADD COLUMN \`${col}\` ${def}`);
    }
  }
}

export async function initDb() {
  if (pool) return pool;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const cfg = getDbConfig();

    if (process.env.DB_AUTO_CREATE_DB !== 'false') {
      try {
        const adminConn = await mysql.createConnection({
          host: cfg.host,
          port: cfg.port,
          user: cfg.user,
          password: cfg.password,
          ssl: cfg.ssl,
        });
        try {
          await adminConn.query(
            `CREATE DATABASE IF NOT EXISTS \`${cfg.database.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
          );
        } finally {
          await adminConn.end();
        }
      } catch {
        // Cloud MySQL providers often pre-create the database and restrict CREATE DATABASE
      }
    }

    const nextPool = mysql.createPool({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      database: cfg.database,
      ssl: cfg.ssl,
      waitForConnections: true,
      connectionLimit: process.env.VERCEL ? 3 : 10,
      decimalNumbers: true,
    });

    const conn = await nextPool.getConnection();
    try {
      await conn.query(`
        CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          nama VARCHAR(150) NOT NULL,
          email VARCHAR(150) NOT NULL UNIQUE,
          sandi_hash VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await conn.query(`
        CREATE TABLE IF NOT EXISTS layanan (
          id INT AUTO_INCREMENT PRIMARY KEY,
          nama VARCHAR(120) NOT NULL,
          harga INT NOT NULL,
          estimasi VARCHAR(100) NOT NULL DEFAULT '-'
        )
      `);

      await conn.query(`
        CREATE TABLE IF NOT EXISTS pesanan (
          id INT AUTO_INCREMENT PRIMARY KEY,
          no VARCHAR(40) NOT NULL UNIQUE,
          email VARCHAR(150) NOT NULL DEFAULT '',
          nama VARCHAR(150) NOT NULL,
          wa VARCHAR(40) NOT NULL DEFAULT '',
          layanan VARCHAR(120) NOT NULL,
          harga INT NOT NULL,
          berat DECIMAL(10, 2) NOT NULL,
          total INT NOT NULL,
          estimasi VARCHAR(100) NOT NULL DEFAULT '-',
          antar VARCHAR(80) NOT NULL DEFAULT 'Jemput & Antar',
          alamat TEXT NOT NULL,
          catatan TEXT,
          kurir VARCHAR(120) NOT NULL DEFAULT '',
          berat_aktual DECIMAL(10, 2) NULL,
          total_akhir INT NULL,
          lunas TINYINT(1) NOT NULL DEFAULT 0,
          status VARCHAR(60) NOT NULL DEFAULT 'Pesanan Diterima',
          waktu VARCHAR(80) NOT NULL DEFAULT '',
          lat DECIMAL(10, 7) NULL,
          lng DECIMAL(10, 7) NULL,
          jarak_km DECIMAL(10, 2) NULL,
          ongkir INT NOT NULL DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await ensurePesananColumns(conn, cfg.database);

      await conn.query(`
        CREATE TABLE IF NOT EXISTS app_meta (
          meta_key VARCHAR(64) PRIMARY KEY,
          meta_value VARCHAR(255) NOT NULL
        )
      `);

      const [metaRows] = await conn.query(
        'SELECT meta_value FROM app_meta WHERE meta_key = ?',
        ['seeded_v1']
      );

      if (metaRows.length === 0) {
        const [layananCount] = await conn.query('SELECT COUNT(*) AS cnt FROM layanan');
        if (layananCount[0].cnt === 0) {
          for (const l of SEED_LAYANAN) {
            await conn.execute(
              'INSERT INTO layanan (id, nama, harga, estimasi) VALUES (?, ?, ?, ?)',
              [l.id, l.nama, l.harga, l.estimasi]
            );
          }
        }

        const [pesananCount] = await conn.query('SELECT COUNT(*) AS cnt FROM pesanan');
        if (pesananCount[0].cnt === 0) {
          await insertSeedPesanan(conn);
        }

        await conn.execute(
          'INSERT INTO app_meta (meta_key, meta_value) VALUES (?, ?)',
          ['seeded_v1', '1']
        );
      }
    } finally {
      conn.release();
    }

    pool = nextPool;
    return pool;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

export async function getPool() {
  return initDb();
}
