export const STATUS = [
  'Pesanan Diterima',
  'Sedang Diproses',
  'Selesai & Packing',
  'Siap Dikirim',
  'Selesai',
];

export const KURIR = ['Azril Tumbler ', 'Ravi Kopling', 'Kapet Nyelempit'];

export const TOKO_KOORDINAT = {
  lat: -7.3116,
  lng: 112.7289,
  nama: 'PatLaundry Ketintang',
  alamat: 'Ketintang, Kec. Gayungan, Surabaya',
};

export const GRATIS_RADIUS_KM = 1.5;
export const ONGKIR_PER_KM = 2000;

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

export function hitungOngkir(jarakKm) {
  if (!Number.isFinite(jarakKm) || jarakKm <= GRATIS_RADIUS_KM) return 0;
  const kmLuar = Math.ceil(jarakKm - GRATIS_RADIUS_KM);
  return kmLuar * ONGKIR_PER_KM;
}

export const SEED_ADMIN = {
  nama: 'Admin PatLaundry',
  email: 'admin@laundryku.com',
  sandi: 'admin123',
  role: 'admin',
};

export const SEED_LAYANAN = [
  { id: 1, nama: 'Cuci Kering', harga: 7000, estimasi: '2 hari' },
  { id: 2, nama: 'Cuci + Setrika', harga: 10000, estimasi: '2 hari' },
  { id: 3, nama: 'Setrika', harga: 5000, estimasi: '1-2 hari' },
  { id: 4, nama: 'Express', harga: 15000, estimasi: '6-8 jam' },
];

export const SEED_PESANAN = [
  {
    no: 'LK-2025-0891',
    email: '',
    nama: 'Azril Tumbler',
    wa: '',
    layanan: 'Cuci + Setrika',
    harga: 10000,
    berat: 3.5,
    total: 35000,
    estimasi: '2 hari',
    antar: 'Jemput & Antar',
    alamat: 'Jl. Cempaka Putih No. 12, Jakarta Pusat',
    catatan: '',
    kurir: 'Rian Permana',
    beratAktual: null,
    totalAkhir: null,
    lunas: false,
    status: 'Sedang Diproses',
    waktu: '2025-01-10 09:00',
    lat: null,
    lng: null,
    jarakKm: 0,
    ongkir: 0,
  },
  {
    no: 'LK-2025-0892',
    email: '',
    nama: 'Ravi Kopling ',
    wa: '',
    layanan: 'Express',
    harga: 15000,
    berat: 2,
    total: 30000,
    estimasi: '6-8 jam',
    antar: 'Antar Mandiri',
    alamat: '-',
    catatan: '',
    kurir: '',
    beratAktual: null,
    totalAkhir: null,
    lunas: false,
    status: 'Pesanan Diterima',
    waktu: '2025-01-10 10:30',
    lat: null,
    lng: null,
    jarakKm: 0,
    ongkir: 0,
  },
  {
    no: 'LK-2025-0720',
    email: '',
    nama: 'Kapet Nyelempit',
    wa: '',
    layanan: 'Cuci Kering',
    harga: 7000,
    berat: 4,
    total: 28000,
    estimasi: '2 hari',
    antar: 'Jemput & Antar',
    alamat: 'Jl. Melati No. 8, Jakarta Selatan',
    catatan: '',
    kurir: 'Dimas Saputra',
    beratAktual: null,
    totalAkhir: null,
    lunas: false,
    status: 'Selesai',
    waktu: '2025-01-08 14:15',
    lat: null,
    lng: null,
    jarakKm: 0,
    ongkir: 0,
  },
];
