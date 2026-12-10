import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useHeaderIndicator } from '../components/UserHeader';
import UserFooter from '../components/UserFooter';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

export default function LandingPage() {
  const headerRef = useRef(null);
  const navRef = useRef(null);
  const rootRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [mulai, setMulai] = useState(5000);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();

  let masukTo = '/login';
  let masukText = 'Masuk / Daftar';
  if (user?.role === 'pelanggan') {
    masukTo = '/beranda';
    masukText = 'Akun Saya';
  } else if (user?.role === 'admin') {
    masukTo = '/admin/dashboard';
    masukText = 'Dashboard Admin';
  }

  useHeaderIndicator(headerRef, navRef, [activeIdx, menuOpen]);

  useEffect(() => {
    let mounted = true;
    apiRequest('/api/layanan')
      .then((list) => {
        if (!mounted || !Array.isArray(list) || !list.length) return;
        const minHarga = Math.min(...list.map((l) => +l.harga || 5000));
        setMulai(minHarga);
      })
      .catch(() => {
        // fallback to default/cached price
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    document.title = 'PatLaundry | Laundry Bersih, Praktis, Tanpa Ribet';

    const ids = ['#beranda', '#layanan', '#tentang'];
    const sorot = () => {
      let terbaik = 0;
      let atas = -Infinity;
      ids.forEach((sel, k) => {
        const s = document.querySelector(sel);
        if (!s) return;
        const t = s.getBoundingClientRect().top;
        if (t <= 120 && t > atas) {
          terbaik = k;
          atas = t;
        }
      });
      setActiveIdx(terbaik);
    };

    window.addEventListener('scroll', sorot);
    sorot();

    let io;
    const timeouts = [];
    if (
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      'IntersectionObserver' in window &&
      rootRef.current
    ) {
      io = new IntersectionObserver(
        (daftar) =>
          daftar.forEach((en) => {
            if (!en.isIntersecting) return;
            const el = en.target;
            el.classList.add('tampil');
            const tid = setTimeout(() => {
              el.classList.remove('reveal', 'tampil');
              el.style.transitionDelay = '';
            }, 900);
            timeouts.push(tid);
            io.unobserve(el);
          }),
        { threshold: 0.12 }
      );
      rootRef.current
        .querySelectorAll(
          '.judul-tengah, .fitur-grid .kartu, .langkah .kartu, .strip, .cta, .foot-isi > div'
        )
        .forEach((el, i) => {
          el.classList.add('reveal');
          el.style.transitionDelay = (i % 4) * 90 + 'ms';
          io.observe(el);
        });
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('scroll', sorot);
      window.removeEventListener('keydown', onKeyDown);
      if (io) io.disconnect();
      timeouts.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="user-shell landing-shell" ref={rootRef}>
      <header className="top" ref={headerRef}>
        <div className="logo">
          Pat<span>Laundry</span>
        </div>
        <nav ref={navRef} className={menuOpen ? 'open' : ''}>
          <a
            href="#beranda"
            className={activeIdx === 0 ? 'aktif' : ''}
            onClick={() => setMenuOpen(false)}
          >
            Beranda
          </a>
          <a
            href="#layanan"
            className={activeIdx === 1 ? 'aktif' : ''}
            onClick={() => setMenuOpen(false)}
          >
            Layanan
          </a>
          <a
            href="#tentang"
            className={activeIdx === 2 ? 'aktif' : ''}
            onClick={() => setMenuOpen(false)}
          >
            Tentang Kami
          </a>
          <Link
            className="nav-pesan-mobile"
            to="/pemesanan"
            onClick={() => setMenuOpen(false)}
          >
            Pesan Sekarang
          </Link>
        </nav>
        <div className="aksi-atas">
          <Link className="teks" id="masuk" to={masukTo}>
            {masukText}
          </Link>
          <Link className="btn" to="/pemesanan">
            Pesan Sekarang
          </Link>
        </div>
        <button
          type="button"
          className="menu-btn"
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          )}
        </button>
      </header>

      <main className="wrap">
        <section id="beranda" className="hero2">
          <div>
            <span className="pill hero-anim">Layanan antar jemput gratis</span>
            <h1 className="hero-anim d1">
              Laundry Bersih, <em>Praktis</em>, Tanpa Ribet.
            </h1>
            <p className="sub hero-anim d2">
              Solusi mencuci pakaian harian, kantor, dan keluarga dengan standar kebersihan higienis,
              parfum premium tahan lama, serta fasilitas antar-jemput cepat tepat waktu.
            </p>
            <div className="tombol hero-anim d3">
              <Link className="btn" to="/pemesanan">
                Pesan Sekarang
              </Link>
              <a className="btn garis" href="#layanan">
                Lihat Layanan
              </a>
            </div>
            <div className="statistik hero-anim d4">
              <div>
                <b>15.000+</b>
                <span>Pelanggan puas</span>
              </div>
              <div>
                <b>99,8%</b>
                <span>Kepuasan</span>
              </div>
              <div>
                <b>4,9 &#9733;</b>
                <span>1.000+ ulasan</span>
              </div>
            </div>
          </div>
          <div className="visual" aria-label="Pakaian bersih terlipat rapi">
            <img
              src="/img/hero-laundry.jpg"
              alt="Pakaian dan handuk bersih terlipat rapi di PatLaundry"
              className="visual-img"
            />
            <span className="jamin">&#10003; Garansi bersih 100%</span>
            <div className="visual-badge-bawah">
              <b>Ketintang, Surabaya</b>
              <span>Gratis Jemput &amp; Antar</span>
            </div>
          </div>
        </section>

        <section id="tentang" className="jarak">
          <div className="judul-tengah">
            <span className="pill">Mengapa memilih kami</span>
            <h2>Standar Kualitas Tertinggi untuk Pakaian Anda</h2>
            <p className="sub">
              Kombinasi teknologi mesin cuci modern dengan tenaga ahli profesional yang siap merawat
              pakaian Anda.
            </p>
          </div>
          <div className="fitur-grid">
            <article className="kartu">
              <span className="ikon besar">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                </svg>
              </span>
              <h3>1 Mesin 1 Pelanggan</h3>
              <p>
                Pakaian Anda dijamin tidak bercampur dengan pakaian pelanggan lain. Bersih, steril, dan
                bebas kontaminasi.
              </p>
            </article>
            <article className="kartu">
              <span className="ikon besar">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
                </svg>
              </span>
              <h3>Parfum Premium 3 Hari</h3>
              <p>
                Formula pewangi tahan lama yang menjaga aroma pakaian tetap segar hingga 3 hari setelah
                dicuci.
              </p>
            </article>
            <article className="kartu">
              <span className="ikon besar">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M2 7h12v9H2zM14 10h4l4 3v3h-8z" />
                  <circle cx="7" cy="18" r="2" />
                  <circle cx="17" cy="18" r="2" />
                </svg>
              </span>
              <h3>Antar-Jemput Gratis</h3>
              <p>
                Kurir kami datang ke alamat Anda dan mengantar kembali cucian bersih tanpa biaya
                tambahan di radius tertentu.
              </p>
            </article>
            <article className="kartu">
              <span className="ikon besar">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </span>
              <h3>Pelacakan Real-time</h3>
              <p>
                Pantau tahapan cucian dari pesanan diterima hingga siap diantar langsung dari dashboard
                Anda.
              </p>
            </article>
          </div>
        </section>

        <section id="layanan" className="jarak">
          <div className="judul-tengah">
            <span className="pill">Proses mudah</span>
            <h2>3 Langkah Pakaian Bersih Kembali</h2>
            <p className="sub">Pesan sekali, sisanya kami yang urus.</p>
          </div>
          <div className="langkah">
            <article className="kartu">
              <span className="nomor">1</span>
              <h3>Pesan Online</h3>
              <p>Tentukan jenis layanan, isi alamat, dan pilih penjemputan sesuai preferensi Anda.</p>
            </article>
            <article className="kartu">
              <span className="nomor">2</span>
              <h3>Kami Cuci &amp; Rawat</h3>
              <p>
                Pakaian ditimbang, dicuci dengan bahan higienis, lalu dilipat atau disetrika dengan
                rapi.
              </p>
            </article>
            <article className="kartu">
              <span className="nomor">3</span>
              <h3>Antar Kembali</h3>
              <p>
                Pakaian diantar kurir ke depan pintu Anda dalam keadaan bersih, wangi, dan siap pakai.
              </p>
            </article>
          </div>
          <div className="strip">
            <div>
              <b>Ingin estimasi biaya laundry?</b>
              <br />
              <span className="sub" style={{ margin: 0 }}>
                Layanan cuci kiloan mulai dari{' '}
                <b id="mulai" style={{ color: 'var(--biru)' }}>
                  Rp {mulai.toLocaleString('id-ID')} / kg
                </b>{' '}
                dengan durasi standar 2 hari kerja.
              </span>
            </div>
            <Link className="btn garis" to="/beranda">
              Daftar Harga Lengkap
            </Link>
          </div>
          <div className="cta">
            <h2>Pakaian menumpuk? Biarkan LaundryKu yang selesaikan hari ini.</h2>
            <p>
              Kami siap menjemput cucian Anda langsung ke rumah. Nikmati pakaian segar, rapi, dan harum
              tanpa repot menyuci sendiri.
            </p>
            <div className="tombol" style={{ margin: 0 }}>
              <Link className="btn" to="/pemesanan">
                Pesan Sekarang
              </Link>
              <a
                className="btn wa"
                href="https://wa.me/6287840383900"
                target="_blank"
                rel="noopener noreferrer"
              >
                Hubungi WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      <UserFooter variant="default" />
    </div>
  );
}
