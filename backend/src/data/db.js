import { MongoClient, ServerApiVersion } from 'mongodb';
import { SEED_ADMIN, SEED_LAYANAN, SEED_PESANAN } from '../config/constants.js';
import { hashPassword } from '../utils/password.js';

let client = null;
let db = null;
let initPromise = null;

function getMongoUri() {
  // Jika ada MONGODB_URI di .env, pakai itu
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }

  // Fallback ke local MongoDB
  const host = process.env.MONGO_HOST || 'localhost';
  const port = process.env.MONGO_PORT || '27017';
  const dbName = process.env.MONGO_DB_NAME || 'patlaundry';
  const user = process.env.MONGO_USER;
  const password = process.env.MONGO_PASSWORD;

  if (user && password) {
    return `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${dbName}?authSource=admin`;
  }

  return `mongodb://${host}:${port}/${dbName}`;
}

function getDbName() {
  if (process.env.MONGODB_URI) {
    try {
      const url = new URL(process.env.MONGODB_URI);
      const dbName = url.pathname.replace(/^\//, '').split('?')[0];
      return dbName || 'patlaundry';
    } catch {
      return 'patlaundry';
    }
  }
  return process.env.MONGO_DB_NAME || 'patlaundry';
}

export function mapPesananRow(doc) {
  if (!doc) return null;
  return {
    no: doc.no,
    email: doc.email || '',
    nama: doc.nama,
    wa: doc.wa || '',
    layanan: doc.layanan,
    harga: Number(doc.harga),
    berat: Number(doc.berat),
    total: Number(doc.total),
    estimasi: doc.estimasi || '-',
    antar: doc.antar || 'Jemput & Antar',
    alamat: doc.alamat,
    catatan: doc.catatan || '',
    kurir: doc.kurir || '',
    beratAktual: doc.beratAktual != null ? Number(doc.beratAktual) : null,
    totalAkhir: doc.totalAkhir != null ? Number(doc.totalAkhir) : null,
    lunas: doc.lunas === true,
    status: doc.status,
    waktu: doc.waktu || '',
    lat: doc.lat != null ? Number(doc.lat) : null,
    lng: doc.lng != null ? Number(doc.lng) : null,
    jarakKm: doc.jarakKm != null ? Number(doc.jarakKm) : 0,
    ongkir: doc.ongkir != null ? Number(doc.ongkir) : 0,
  };
}

export async function insertSeedPesanan(collection) {
  for (const p of SEED_PESANAN) {
    await collection.insertOne({
      no: p.no,
      email: p.email || '',
      nama: p.nama,
      wa: p.wa || '',
      layanan: p.layanan,
      harga: p.harga,
      berat: p.berat,
      total: p.total,
      estimasi: p.estimasi || '-',
      antar: p.antar || 'Jemput & Antar',
      alamat: p.alamat,
      catatan: p.catatan || '',
      kurir: p.kurir || '',
      beratAktual: p.beratAktual ?? null,
      totalAkhir: p.totalAkhir ?? null,
      lunas: p.lunas === true,
      status: p.status,
      waktu: p.waktu || '',
      lat: p.lat ?? null,
      lng: p.lng ?? null,
      jarakKm: p.jarakKm ?? 0,
      ongkir: p.ongkir ?? 0,
      createdAt: new Date(),
    });
  }
}

export async function initDb() {
  if (db) return db;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const uri = getMongoUri();
    const dbName = getDbName();

    console.log('[MongoDB] Connecting to database:', dbName);

    // Client options
    const options = {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
      maxPoolSize: 10,
      minPoolSize: 2,
      connectTimeoutMS: 15000,
      socketTimeoutMS: 45000,
    };

    client = new MongoClient(uri, options);
    await client.connect();

    console.log('[MongoDB] Connected successfully');

    db = client.db(dbName);

    // Create indexes
    const usersCollection = db.collection('users');
    await usersCollection.createIndex({ email: 1 }, { unique: true });

    const pesananCollection = db.collection('pesanan');
    await pesananCollection.createIndex({ no: 1 }, { unique: true });
    await pesananCollection.createIndex({ email: 1 });

    // Check if data sudah seeded
    const metaCollection = db.collection('app_meta');
    const seededDoc = await metaCollection.findOne({ metaKey: 'seeded_v1' });

    if (!seededDoc) {
      console.log('[MongoDB] Seeding initial data...');

      // Seed admin user
      const usersCollection = db.collection('users');
      const adminExists = await usersCollection.findOne({ email: SEED_ADMIN.email });
      
      if (!adminExists) {
        const sandiHash = hashPassword(SEED_ADMIN.sandi);
        await usersCollection.insertOne({
          nama: SEED_ADMIN.nama,
          email: SEED_ADMIN.email,
          sandiHash,
          role: SEED_ADMIN.role,
          createdAt: new Date(),
        });
        console.log('[MongoDB] Admin user created');
      }

      // Seed layanan
      const layananCollection = db.collection('layanan');
      const layananCount = await layananCollection.countDocuments();

      if (layananCount === 0) {
        await layananCollection.insertMany(
          SEED_LAYANAN.map((l) => ({
            _id: l.id,
            nama: l.nama,
            harga: l.harga,
            estimasi: l.estimasi,
            createdAt: new Date(),
          }))
        );
        console.log('[MongoDB] Layanan seeded');
      }

      // Seed pesanan
      const pesananCount = await pesananCollection.countDocuments();
      if (pesananCount === 0) {
        await insertSeedPesanan(pesananCollection);
        console.log('[MongoDB] Pesanan seeded');
      }

      await metaCollection.insertOne({
        metaKey: 'seeded_v1',
        metaValue: '1',
        createdAt: new Date(),
      });

      console.log('[MongoDB] Seeding completed');
    }

    return db;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    console.error('[MongoDB] Connection failed:', err);
    throw err;
  }
}

export async function getDb() {
  return initDb();
}

// Graceful shutdown
process.on('SIGINT', async () => {
  if (client) {
    await client.close();
    console.log('[MongoDB] Connection closed');
  }
  process.exit(0);
});
