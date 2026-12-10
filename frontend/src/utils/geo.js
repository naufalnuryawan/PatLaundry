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
