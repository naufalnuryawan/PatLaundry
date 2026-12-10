import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import UserHeader from '../components/UserHeader';
import UserFooter from '../components/UserFooter';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { rp, WAJIB_LOGIN } from '../utils/storage';

const DETAIL = {
  'Cuci Kering': {
    label: 'Paling Hemat',
    fitur: ['Deterjen anti-bakteri', 'Pengering suhu terukur', 'Lipat rapi higienis'],
  },
  'Cuci + Setrika': {
    label: 'Rekomendasi Utama',
    populer: true,
    fitur: [
      'Pencucian higienis',
      'Setrika siap presisi anti-kusut',
      'Pewangi premium pilihan',
    ],
  },
  Setrika: {
    label: 'Khusus Pakaian Bersih',
    fitur: ['Setrika siap profesional', 'Pelicin pakaian wangi', 'Gantungan / packing rapi'],
  },
  Express: {
    label: 'Selesai 6-8 Jam',
    fitur: [
      'Prioritas mesin utama',
      'Cuci, kering & setrika kilat',
      'Siap pakai di hari yang sama',
    ],
  },
};

export default function BerandaPage() {
  const navigate = useNavigate();
  const { user, authLoading, clearUser } = useAuth();
  const [berat, setBerat] = useState(3);
  const [layanan, setLayanan] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      const list = await apiRequest('/api/layanan');
      if (Array.isArray(list)) {
        setLayanan(list);
      }
    } catch (err) {
      if (err.status === 401) {
        clearUser();
        navigate('/login', { replace: true });
      }
    }
  }, [clearUser, navigate]);

  useEffect(() => {
    document.title = 'Beranda | PatLaundry';
    if (authLoading || (WAJIB_LOGIN && user?.role !== 'pelanggan')) {
      return;
    }
    fetchData();
    window.addEventListener('focus', fetchData);
    return () => window.removeEventListener('focus', fetchData);
  }, [authLoading, fetchData, user]);

  if (authLoading) {
    return null;
  }

  if (WAJIB_LOGIN && user?.role !== 'pelanggan') {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="user-shell">
      <UserHeader showOrderBtn />
      <main>
        <section className="hero">
          <span className="pill">Pilihan layanan terbaik</span>
          <h1>Daftar Layanan &amp; Paket Cuci</h1>
          <p className="sub">
            Pilih paket perawatan pakaian yang paling sesuai dengan kebutuhan Anda. Semua harga
            transparan per kilogram tanpa biaya tersembunyi.
          </p>
        </section>

        <div className="kartu estimasi">
          <div>
            <b>Estimasi Biaya Cepat</b>
            <br />
            <span className="sub">
              Geser perkiraan berat untuk melihat perbandingan total biaya instan.
            </span>
          </div>
          <div className="stepper">
            <span className="sub" style={{ margin: 0 }}>
              Perkiraan:
            </span>
            <button
              id="kurang"
              type="button"
              aria-label="Kurangi berat"
              onClick={() => setBerat((b) => Math.max(1, b - 1))}
            >
              &minus;
            </button>
            <b id="berat">{berat}</b>
            <span>kg</span>
            <button
              id="tambah"
              type="button"
              aria-label="Tambah berat"
              onClick={() => setBerat((b) => b + 1)}
            >
              +
            </button>
            <span className="pill otomatis" style={{ margin: 0 }}>
              Otomatis terhitung
            </span>
          </div>
        </div>

        <div className="grid" id="daftar">
          {layanan.map((l) => {
            const d = DETAIL[l.nama] || { label: 'Layanan', fitur: [] };
            return (
              <article key={l.id} className={`paket ${d.populer ? 'populer' : ''}`}>
                {d.populer && <span className="pita">Paling Populer</span>}
                <div className="paket-atas">
                  <span className="label">{d.label}</span>
                  <span className="ikon">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
                    </svg>
                  </span>
                </div>
                <h3>{l.nama}</h3>
                <p className="harga">
                  {rp(l.harga)}
                  <small> /kg</small>
                </p>
                <p className="hitung">Total kalkulasi: {rp(l.harga * berat)}</p>
                <ul className="fitur">
                  {d.fitur.map((f, idx) => (
                    <li key={idx}>{f}</li>
                  ))}
                  <li>Estimasi selesai {l.estimasi}</li>
                </ul>
                <Link
                  className={`btn ${d.populer ? '' : 'garis'} penuh`}
                  to={`/pemesanan?layanan=${l.id}&berat=${berat}`}
                >
                  Pesan Sekarang
                </Link>
              </article>
            );
          })}
        </div>

        <section className="bawah">
          <div className="kartu">
            <span className="garansi">Garansi Kepuasan</span>
            <p className="sub" style={{ margin: 0, fontSize: '12px' }}>
              Perlindungan pelanggan
            </p>
            <h2>Jaminan Kualitas LaundryKu</h2>
            <div className="jamin">
              <div>
                <b>100% Ganti Rugi</b>
                <span className="sub">
                  Pakaian rusak atau hilang dalam proses kami diganti sesuai syarat &amp; ketentuan
                  yang transparan.
                </span>
              </div>
              <div>
                <b>Bebas Konsultasi Kain</b>
                <span className="sub">
                  Ragu cara perawatan sutra, katun premium, atau jas? Tim kami siap memberi panduan
                  cuci terbaik.
                </span>
              </div>
            </div>
            <p className="sub" style={{ margin: '14px 0 0' }}>
              &#10003; Tanpa minimum berat cuci kiloan &nbsp;&middot;&nbsp; Antar-jemput gratis
              radius 3 km
            </p>
          </div>
          <aside className="khusus">
            <h2>Punya Cucian Khusus?</h2>
            <p>
              Kami juga melayani pencucian bed cover, selimut tebal, gorden, dan sepatu dengan
              deterjen ramah serat khusus.
            </p>
            <a
              className="btn"
              href="https://wa.me/6287840383900"
              target="_blank"
              rel="noopener noreferrer"
            >
              Tanya Customer Service
            </a>
          </aside>
        </section>
      </main>
      <UserFooter variant="beranda" />
    </div>
  );
}
