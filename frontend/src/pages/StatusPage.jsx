import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import UserHeader from '../components/UserHeader';
import UserFooter from '../components/UserFooter';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { rp, STATUS, WAJIB_LOGIN } from '../utils/storage';

const NOTE = [
  'Pesanan masuk',
  'Tahap pengerjaan',
  'Pengecekan kualitas',
  'Siap diantar',
  'Cucian diterima',
];

const tagihan = (p) => (p.totalAkhir != null ? p.totalAkhir : p.total);

export default function StatusPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const qrisRef = useRef(null);
  const { user, authLoading, clearUser } = useAuth();

  const paramNo = searchParams.get('no') || '';
  const paramBaru = searchParams.get('baru') === '1';

  const [pesananList, setPesananList] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [inputNo, setInputNo] = useState(paramNo);
  const [aktifNo, setAktifNo] = useState(paramNo);
  const [activeOrder, setActiveOrder] = useState(null);
  const [orderNotFound, setOrderNotFound] = useState(false);
  const [baruAktif, setBaruAktif] = useState(paramBaru);
  const [qrisOrder, setQrisOrder] = useState(null);
  const [paying, setPaying] = useState(false);

  const loadOrderByNo = useCallback(
    async (no) => {
      const cleaned = no.trim().toUpperCase();
      if (!cleaned) {
        setActiveOrder(null);
        setOrderNotFound(false);
        return;
      }
      try {
        const order = await apiRequest(`/api/pesanan/${encodeURIComponent(cleaned)}`);
        setActiveOrder(order);
        setOrderNotFound(false);
      } catch (err) {
        if (err.status === 401) {
          clearUser();
          navigate('/login');
          return;
        }
        setActiveOrder(null);
        setOrderNotFound(true);
      }
    },
    [clearUser, navigate]
  );

  const refreshData = useCallback(
    async (targetNo) => {
      try {
        const list = await apiRequest('/api/pesanan');
        const safeList = Array.isArray(list) ? list : [];
        setPesananList(safeList);
        setLoaded(true);

        const reversed = [...safeList].reverse();
        const chosenNo = targetNo || (reversed[0] && reversed[0].no) || '';
        if (chosenNo) {
          if (!targetNo) {
            setInputNo(chosenNo);
            setAktifNo(chosenNo);
          }
          await loadOrderByNo(chosenNo);
        }
      } catch (err) {
        if (err.status === 401) {
          clearUser();
          navigate('/login');
        }
      }
    },
    [clearUser, loadOrderByNo, navigate]
  );

  useEffect(() => {
    document.title = 'Status Cucian | PatLaundry';
    if (authLoading || (WAJIB_LOGIN && user?.role !== 'pelanggan')) {
      return;
    }
    refreshData(paramNo);

    const onFocus = () => {
      refreshData(aktifNo || paramNo);
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [aktifNo, authLoading, paramNo, refreshData, user]);

  if (authLoading) {
    return null;
  }

  if (WAJIB_LOGIN && user?.role !== 'pelanggan') {
    return <Navigate to="/login" replace />;
  }

  const riwayat = [...pesananList].reverse();

  const handleCari = (e) => {
    e.preventDefault();
    setAktifNo(inputNo);
    setBaruAktif(false);
    loadOrderByNo(inputNo);
  };

  const handleSelectRiwayat = (no) => {
    setInputNo(no);
    setAktifNo(no);
    setBaruAktif(false);
    loadOrderByNo(no);
  };

  const openQris = (p) => {
    setQrisOrder(p);
    if (qrisRef.current && !qrisRef.current.open) {
      qrisRef.current.showModal();
    }
  };

  const handleConfirmQris = async () => {
    if (!qrisOrder || paying) return;
    setPaying(true);
    try {
      const updated = await apiRequest(
        `/api/pesanan/${encodeURIComponent(qrisOrder.no)}/bayar-qris`,
        { method: 'POST' }
      );
      setActiveOrder((prev) => (prev && prev.no === updated.no ? updated : prev));
      setPesananList((prev) => prev.map((item) => (item.no === updated.no ? updated : item)));
      if (qrisRef.current && qrisRef.current.open) {
        qrisRef.current.close();
      }
    } catch (err) {
      if (err.status === 401) {
        clearUser();
        navigate('/login');
      } else {
        window.alert(err.message || 'Gagal memproses simulasi pembayaran QRIS.');
      }
    } finally {
      setPaying(false);
    }
  };

  const renderHasil = () => {
    if (!aktifNo) return null;
    if (orderNotFound && !activeOrder) {
      return (
        <p className="kosong">
          Pesanan tidak ditemukan. Periksa kembali nomor pesanannya.
        </p>
      );
    }
    if (!activeOrder) return null;

    const p = activeOrder;
    const i = STATUS.indexOf(p.status);
    const lunas = !!p.lunas;
    const ditimbang = p.beratAktual != null;
    const bayar = lunas ? 'Lunas' : ditimbang ? 'Menunggu pembayaran' : 'Menunggu penimbangan';

    return (
      <>
        {baruAktif && (
          <p className="sukses">
            Pesanan berhasil dibuat. Simpan nomor pesananmu <b>#{p.no}</b>. Kurir kami akan
            menjemput cucian ke alamatmu.
          </p>
        )}
        <div className="kartu">
          <div className="kepala">
            <div>
              <b style={{ fontSize: '18px' }}>#{p.no}</b>{' '}
              <span className="lencana">{p.status}</span>
              <br />
              <span className="sub">Waktu masuk: {p.waktu || '-'}</span>
            </div>
            <div>
              <span className="lencana">{p.antar}</span>{' '}
              <span className={`lencana ${lunas ? 'hijau' : ''}`}>{bayar}</span>
            </div>
          </div>
          <div className="baris">
            <b>Tahapan Pengerjaan Pakaian</b>
            <b style={{ color: 'var(--biru)' }}>
              Progres: {Math.round((i / (STATUS.length - 1)) * 100)}%
            </b>
          </div>
          <ol className="tahap">
            {STATUS.map((s, k) => (
              <li key={s} className={k < i ? 'selesai' : k === i ? 'sekarang' : ''}>
                {s}
                <small>{NOTE[k]}</small>
              </li>
            ))}
          </ol>
          <div className="tiga">
            <div className="kolom">
              <h4>Rincian Layanan</h4>
              <div className="baris">
                <span>Jenis layanan</span>
                <b>{p.layanan}</b>
              </div>
              <div className="baris">
                <span>{ditimbang ? 'Berat aktual' : 'Estimasi berat'}</span>
                <b>{ditimbang ? p.beratAktual : p.berat} kg</b>
              </div>
              {p.ongkir > 0 && (
                <div className="baris">
                  <span>Ongkir ({Number(p.jarakKm || 0).toFixed(1)} km)</span>
                  <b>{rp(p.ongkir)}</b>
                </div>
              )}
              <div className="baris">
                <span>{ditimbang ? 'Total tagihan' : 'Estimasi total'}</span>
                <b className="total">{rp(tagihan(p))}</b>
              </div>
            </div>
            <div className="kolom">
              <h4>Pengantaran</h4>
              <div className="baris">
                <span>Alamat</span>
                <b>{p.alamat}</b>
              </div>
              <div className="baris">
                <span>Catatan</span>
                <b>{p.catatan || '-'}</b>
              </div>
              <div className="baris">
                <span>Kurir</span>
                <b>{p.kurir ? p.kurir : 'Belum ditugaskan'}</b>
              </div>
            </div>
            <div className="kolom">
              <h4>Estimasi Waktu</h4>
              <div className="baris">
                <span>Estimasi selesai</span>
                <b>{p.estimasi || '-'}</b>
              </div>
              <p className="sub" style={{ margin: '8px 0 0' }}>
                Jaminan kebersihan 100%. Pewangi tahan hingga 7 hari dan garansi cuci ulang jika
                belum bersih maksimal.
              </p>
            </div>
          </div>
          {!lunas && !ditimbang && (
            <p className="catatan-bayar">
              Tagihan akhir muncul setelah cucian ditimbang. Pembayaran hanya lewat QRIS.
            </p>
          )}
          <div className="aksi">
            <a
              className="link"
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noopener noreferrer"
            >
              Bantuan WhatsApp / Kurir
            </a>
            {!lunas && ditimbang && (
              <button className="btn" id="bayar" type="button" onClick={() => openQris(p)}>
                Bayar dengan QRIS
              </button>
            )}
            <button
              className="btn garis"
              id="nota"
              type="button"
              onClick={() => window.print()}
            >
              Lihat Nota Digital
            </button>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="user-shell">
      <UserHeader />
      <main>
        <span className="pill">Pelacakan real-time</span>
        <h1>Status Cucian Anda</h1>
        <p className="sub">
          Pantau setiap tahapan pencucian pakaian Anda secara transparan, bersih, dan tepat waktu.
        </p>
        <form className="cari" id="cari" onSubmit={handleCari}>
          <input
            id="no"
            placeholder="Contoh: LK-2025-0891"
            aria-label="Nomor pesanan"
            value={inputNo}
            onChange={(e) => setInputNo(e.target.value)}
          />
          <button className="btn" type="submit">
            Lacak
          </button>
        </form>
        <div id="hasil">{renderHasil()}</div>
        <div className="kartu notif">
          <div>
            <b>Notifikasi otomatis siap kirim</b>
            <br />
            <span className="sub">
              Anda akan menerima pesan WhatsApp resmi ketika cucian mulai diberangkatkan oleh kurir
              kami.
            </span>
          </div>
          <Link className="btn garis" to="/pemesanan">
            Pesan Laundry Baru
          </Link>
        </div>
        <div className="judul-riwayat">
          <h2>Riwayat pesanan terakhir</h2>
          <span className="sub" id="jumlah">
            Menampilkan {riwayat.length} pesanan terbaru
          </span>
        </div>
        <div className="tabel-wrap">
          <table>
            <thead>
              <tr>
                <th>No. Pesanan &amp; Tanggal</th>
                <th>Layanan</th>
                <th>Berat</th>
                <th>Total Harga</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="riwayat">
              {riwayat.length ? (
                riwayat.map((p) => (
                  <tr key={p.no}>
                    <td>
                      <button
                        className="link"
                        type="button"
                        data-no={p.no}
                        onClick={() => handleSelectRiwayat(p.no)}
                      >
                        #{p.no}
                      </button>
                      <br />
                      <span className="sub">{p.waktu || ''}</span>
                    </td>
                    <td>{p.layanan}</td>
                    <td>{p.beratAktual != null ? p.beratAktual : p.berat} kg</td>
                    <td>
                      <b style={{ color: 'var(--biru)' }}>{rp(tagihan(p))}</b>
                    </td>
                    <td>
                      <span className={`lencana ${p.status === 'Selesai' ? 'hijau' : ''}`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : loaded ? (
                <tr>
                  <td colSpan={5} className="kosong">
                    Belum ada pesanan. Buat pesanan pertamamu lewat menu Pesan.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </main>
      <dialog id="qris" ref={qrisRef}>
        <h2 style={{ marginTop: 0, textAlign: 'center' }}>Bayar dengan QRIS</h2>
        <p className="sub" style={{ textAlign: 'center' }}>
          Pesanan <b id="q-no">{qrisOrder ? '#' + qrisOrder.no : ''}</b>
        </p>
        <img src="/img/qris.svg" alt="Kode QRIS pembayaran" className="qris-img" />
        <p style={{ textAlign: 'center', margin: '8px 0 0' }}>Nominal yang harus dibayar</p>
        <p className="total" id="q-nominal" style={{ textAlign: 'center', margin: '0 0 8px' }}>
          {qrisOrder ? rp(tagihan(qrisOrder)) : ''}
        </p>
        <p className="sub" style={{ textAlign: 'center' }}>
          Setelah membayar, admin akan memeriksa dan menandai pesananmu lunas.
        </p>
        <button
          className="btn penuh"
          type="button"
          id="tutup"
          disabled={paying}
          onClick={handleConfirmQris}
        >
          {paying ? 'Memproses...' : 'Saya sudah membayar'}
        </button>
      </dialog>
      <UserFooter variant="default" />
    </div>
  );
}
