import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [daftar, setDaftar] = useState(false);
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [pesan, setPesan] = useState('');

  useEffect(() => {
    document.title = 'Masuk | PatLaundry';
  }, []);

  const toggleDaftar = () => {
    setDaftar((prev) => !prev);
    setPesan('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPesan('');
    const cleanEmail = email.trim().toLowerCase();

    try {
      if (daftar) {
        if (sandi.length < 6) {
          setPesan('Kata sandi minimal 6 karakter.');
          return;
        }
        const res = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: { nama: nama.trim(), email: cleanEmail, sandi },
        });
        setUser(res.user);
        navigate('/beranda');
      } else {
        const res = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: { email: cleanEmail, sandi },
        });
        setUser(res.user);

        // Redirect based on role
        if (res.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/beranda');
        }
      }
    } catch (err) {
      setPesan(err.message || 'Gagal memproses permintaan.');
    }
  };

  return (
    <div className="user-shell login">
      <div className="kotak">
        <div className="login-top">
          <Link to="/" className="btn-kembali">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>

          </Link>
        </div>
        <div className="logo">
          Pat<span>Laundry</span>
        </div>
        <h1 id="judul">{daftar ? 'Buat Akun Baru' : 'Selamat Datang Kembali'}</h1>
        <form id="form" onSubmit={handleSubmit}>
          <div id="nama-wrap" hidden={!daftar}>
            <label className="f" htmlFor="nama">
              Nama lengkap
            </label>
            <input
              id="nama"
              autoComplete="name"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </div>
          <label className="f" htmlFor="email">
            Alamat email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label className="f" htmlFor="sandi">
            Kata sandi
          </label>
          <input
            id="sandi"
            type="password"
            required
            autoComplete="current-password"
            value={sandi}
            onChange={(e) => setSandi(e.target.value)}
          />
          <p className="galat" id="pesan" role="alert">
            {pesan}
          </p>
          <button className="btn penuh" id="kirim" type="submit">
            {daftar ? 'Daftar' : 'Masuk'}
          </button>
        </form>
        <p className="tengah" id="ganti-wrap">
          <span id="info-ganti">{daftar ? 'Sudah punya akun?' : 'Belum punya akun?'}</span>{' '}
          <button className="link" id="ganti" type="button" onClick={toggleDaftar}>
            {daftar ? 'Masuk' : 'Daftar sekarang'}
          </button>
        </p>
      </div>
    </div>
  );
}
