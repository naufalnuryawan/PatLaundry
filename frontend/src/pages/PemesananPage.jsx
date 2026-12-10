import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import UserHeader from '../components/UserHeader';
import UserFooter from '../components/UserFooter';
import PickupMap from '../components/PickupMap';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import {
  GRATIS_RADIUS_KM,
  haversineKm,
  hitungOngkir,
  ONGKIR_PER_KM,
  TOKO_KOORDINAT,
} from '../utils/geo';
import { rp, WAJIB_LOGIN } from '../utils/storage';

const TAG = { 'Cuci + Setrika': 'Terlaris', Express: 'Cepat' };

export default function PemesananPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const { user, authLoading, clearUser } = useAuth();

  const [layanan, setLayanan] = useState([]);
  const [pilih, setPilih] = useState(() => +searchParams.get('layanan') || 0);
  const [berat, setBerat] = useState(() => Math.max(1, +searchParams.get('berat') || 3));
  const [nama, setNama] = useState('');
  const [wa, setWa] = useState('');
  const [alamat, setAlamat] = useState('');
  const [catatan, setCatatan] = useState('');
  const [coords, setCoords] = useState({
    lat: TOKO_KOORDINAT.lat,
    lng: TOKO_KOORDINAT.lng,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.nama) {
      setNama((prev) => prev || user.nama);
    }
  }, [user]);

  useEffect(() => {
    document.title = 'Pemesanan | PatLaundry';
    if (authLoading || (WAJIB_LOGIN && user?.role !== 'pelanggan')) {
      return;
    }

    let mounted = true;
    apiRequest('/api/layanan')
      .then((list) => {
        if (!mounted || !Array.isArray(list) || !list.length) return;
        setLayanan(list);
        setPilih((prev) => (list.some((x) => x.id === prev) ? prev : list[0].id));
      })
      .catch((err) => {
        if (err.status === 401) {
          clearUser();
          navigate('/login', { replace: true });
        }
      });

    return () => {
      mounted = false;
    };
  }, [authLoading, clearUser, navigate, user]);

  if (authLoading) {
    return null;
  }

  if (WAJIB_LOGIN && user?.role !== 'pelanggan') {
    return <Navigate to="/login" replace />;
  }

  const l = layanan.find((x) => x.id === pilih) ||
    layanan[0] || { id: pilih, nama: '-', harga: 0, estimasi: '-' };
  const subtotalHarga = l.harga * berat;
  const jarakKm = haversineKm(TOKO_KOORDINAT.lat, TOKO_KOORDINAT.lng, coords.lat, coords.lng);
  const ongkir = hitungOngkir(jarakKm);
  const totalHarga = subtotalHarga + ongkir;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!layanan.length) return;
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  };

  const handleConfirm = async () => {
    if (submitting || !layanan.length) return;
    setSubmitting(true);
    try {
      const order = await apiRequest('/api/pesanan', {
        method: 'POST',
        body: {
          nama: nama.trim(),
          wa: wa.trim(),
          layananId: l.id,
          layanan: l.nama,
          berat,
          alamat: alamat.trim(),
          catatan: catatan.trim(),
          lat: coords.lat,
          lng: coords.lng,
        },
      });
      if (dialogRef.current && dialogRef.current.open) {
        dialogRef.current.close();
      }
      navigate(`/status?no=${order.no}&baru=1`);
    } catch (err) {
      if (err.status === 401) {
        clearUser();
        navigate('/login');
      } else {
        window.alert(err.message || 'Gagal membuat pesanan.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="user-shell">
      <UserHeader />
      <main>
        <span className="pill">Booking online praktis</span>
        <h1>Formulir Pemesanan Laundry</h1>
        <p className="sub">
          Isi data pemesanan di bawah untuk penjemputan atau pengantaran pakaian Anda dengan higienis
          dan tepat waktu.
        </p>
        <form id="form" className="dua" onSubmit={handleSubmit}>
          <div>
            <section className="kartu bagian">
              <h2>1. Data diri pelanggan</h2>
              <label className="f" htmlFor="nama">
                Nama lengkap
              </label>
              <input
                id="nama"
                required
                placeholder="Contoh: Budi Santoso"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
              <label className="f" htmlFor="wa">
                Nomor WhatsApp / HP
              </label>
              <input
                id="wa"
                type="tel"
                required
                placeholder="0812-3456-7890"
                value={wa}
                onChange={(e) => setWa(e.target.value)}
              />
            </section>
            <section className="kartu bagian">
              <h2>2. Pilihan layanan</h2>
              <p className="sub">Pilih jenis perawatan pakaian sesuai kebutuhan.</p>
              <div id="pilihan">
                {layanan.map((item) => (
                  <label key={item.id} className="opsi pilih">
                    <input
                      type="radio"
                      name="layanan"
                      value={item.id}
                      checked={item.id === l.id}
                      onChange={() => setPilih(item.id)}
                    />
                    <span>
                      <em>{item.nama}</em>
                      <b>
                        {rp(item.harga)}
                        <small> /kg</small>
                      </b>
                    </span>
                    {TAG[item.nama] && <i className="tag">{TAG[item.nama]}</i>}
                  </label>
                ))}
              </div>
            </section>
            <section className="kartu bagian">
              <h2>3. Estimasi berat cucian</h2>
              <p className="sub">Tentukan perkiraan berat pakaian kotor Anda.</p>
              <div className="berat-box">
                <div className="stepper">
                  <button
                    type="button"
                    id="kurang"
                    aria-label="Kurangi berat"
                    onClick={() => setBerat((b) => Math.max(1, b - 1))}
                  >
                    &minus;
                  </button>
                  <span className="besar" id="berat">
                    {berat}
                  </span>
                  <span>kg</span>
                  <button
                    type="button"
                    id="tambah"
                    aria-label="Tambah berat"
                    onClick={() => setBerat((b) => b + 1)}
                  >
                    +
                  </button>
                </div>
                <span className="sub" style={{ margin: 0, flex: 1, minWidth: '200px' }}>
                  Berat aktual akan ditimbang ulang secara akurat oleh kurir saat penjemputan.
                </span>
              </div>
            </section>
            <section className="kartu bagian">
              <h2>4. Penjemputan &amp; pengantaran</h2>
              <p className="sub">
                Lokasi toko di Ketintang, Surabaya. Gratis ongkir area Ketintang (&le;{' '}
                {GRATIS_RADIUS_KM} km), di luar Ketintang tambahan {rp(ONGKIR_PER_KM)} / km.
                <i className="promo" style={{ marginLeft: '8px' }}>
                  Gratis Ketintang
                </i>
              </p>
              <PickupMap
                coords={coords}
                jarakKm={jarakKm}
                ongkir={ongkir}
                onChangeCoords={setCoords}
                onAddressHint={(hint) => setAlamat((prev) => prev || hint)}
              />
              <div id="alamat-wrap">
                <label className="f" htmlFor="alamat">
                  Alamat lengkap penjemputan / rumah
                </label>
                <textarea
                  id="alamat"
                  rows="3"
                  required
                  placeholder="Contoh: Jl. Ketintang Baru No. 12, Gayungan, Surabaya"
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                />
              </div>
            </section>
            <section className="kartu bagian">
              <h2>5. Catatan tambahan</h2>
              <p className="sub">Instruksi khusus untuk perawatan cucian Anda.</p>
              <textarea
                id="catatan"
                rows="2"
                placeholder="Pisahkan kemeja putih dipisah, gunakan deterjen parfum 'ocean' jika ada."
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
              />
            </section>
          </div>
          <aside className="kartu ringkas">
            <h2 style={{ marginTop: 0 }}>
              <span className="live">Live Est.</span>Ringkasan Pesanan
            </h2>
            <div className="baris">
              <span>Layanan terpilih</span>
              <b id="r-layanan">{l.nama}</b>
            </div>
            <div className="baris">
              <span>Harga per kg</span>
              <b id="r-harga">{rp(l.harga)} / kg</b>
            </div>
            <div className="baris">
              <span>Estimasi berat</span>
              <b id="r-berat">{berat} kg</b>
            </div>
            <div className="baris">
              <span>Subtotal layanan</span>
              <b id="subtotal">{rp(subtotalHarga)}</b>
            </div>
            <div className="baris">
              <span>Biaya antar-jemput</span>
              <b
                id="r-antar"
                style={{ color: ongkir === 0 ? 'var(--hijau)' : 'var(--biru)' }}
              >
                {ongkir === 0
                  ? 'Gratis (Area Ketintang)'
                  : `${rp(ongkir)} (${jarakKm.toFixed(1)} km)`}
              </b>
            </div>
            <hr style={{ border: 0, borderTop: '1px solid var(--garis)' }} />
            <div className="baris">
              <span>
                Total estimasi
                <br />
                <small className="sub">Dapat disesuaikan berat asli</small>
              </span>
              <span className="total" id="total">
                {rp(totalHarga)}
              </span>
            </div>
            <button className="btn penuh" type="submit">
              Konfirmasi Pesanan
            </button>
            <p className="catatan-bayar">
              Pembayaran lewat QRIS setelah cucian ditimbang dan tagihan akhir keluar.
            </p>
            <div className="badge-kecil">
              <span>&#10003; Higienis 100%</span>
              <span>&#10003; Tepat waktu</span>
              <span>&#10003; Garansi bersih</span>
            </div>
          </aside>
        </form>
      </main>
      <dialog id="konfirmasi" ref={dialogRef}>
        <h2 style={{ marginTop: 0 }}>Periksa pesanan Anda</h2>
        <div className="baris">
          <span>Layanan</span>
          <b id="k-layanan">{l.nama}</b>
        </div>
        <div className="baris">
          <span>Estimasi berat</span>
          <b id="k-berat">{berat} kg</b>
        </div>
        <div className="baris">
          <span>Biaya antar-jemput</span>
          <b>{ongkir === 0 ? 'Gratis (Ketintang)' : `${rp(ongkir)} (${jarakKm.toFixed(1)} km)`}</b>
        </div>
        <div className="baris">
          <span>Alamat jemput</span>
          <b id="k-alamat" style={{ textAlign: 'right' }}>
            {alamat.trim()}
          </b>
        </div>
        <div className="baris">
          <span>Total estimasi</span>
          <span className="total" id="k-total">
            {rp(totalHarga)}
          </span>
        </div>
        <p className="sub">Tagihan akhir dihitung setelah cucian ditimbang oleh petugas kami.</p>
        <div className="aksi">
          <button
            className="btn garis"
            type="button"
            id="batal"
            onClick={() => dialogRef.current && dialogRef.current.close()}
          >
            Periksa lagi
          </button>
          <button
            className="btn"
            type="button"
            id="ya"
            disabled={submitting}
            onClick={handleConfirm}
          >
            Ya, pesan sekarang
          </button>
        </div>
      </dialog>
      <UserFooter variant="default" />
    </div>
  );
}
