import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { rp, STATUS } from '../utils/storage';

const STAT_ICONS = {
  biru: (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </svg>
  ),
  oranye: (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </svg>
  ),
  ungu: (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  hijau: (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  ),
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { clearUser } = useAuth();
  const [data, setData] = useState([]);

  const fetchPesanan = useCallback(async () => {
    try {
      const list = await apiRequest('/api/pesanan');
      if (Array.isArray(list)) setData(list);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        clearUser();
        navigate('/login');
      }
    }
  }, [clearUser, navigate]);

  useEffect(() => {
    fetchPesanan();
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchPesanan();
    };
    window.addEventListener('focus', fetchPesanan);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', fetchPesanan);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [fetchPesanan]);

  const aktif = data.filter((p) => p.status !== 'Selesai').length;
  const tunggu = data.filter((p) => p.beratAktual != null && !p.lunas).length;
  const lunasCount = data.filter((p) => p.lunas).length;
  const uang = data
    .filter((p) => p.lunas)
    .reduce((s, p) => s + (p.totalAkhir ?? p.total ?? 0), 0);

  const kartu = [
    ['Total Pesanan', data.length, 'biru'],
    ['Pesanan Aktif', aktif, 'oranye'],
    ['Menunggu Pembayaran', tunggu, 'ungu'],
    [`Pendapatan (${lunasCount} Lunas)`, rp(uang), 'hijau'],
  ];

  const terbaru = data.slice(-5).reverse();

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Ringkasan pesanan dan pendapatan PatLaundry."
      pageTitle="Dashboard | PatLaundry Admin"
    >
      <div className="stat-grid" id="stat">
        {kartu.map(([label, val, color]) => (
          <div key={label} className={`stat ${color}`}>
            <span className="ikon-stat">{STAT_ICONS[color]}</span>
            <div>
              <b>{val}</b>
              <span className="t">{label}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="dua-kol">
        <section className="panel">
          <h2 className="panel-judul">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            Pesanan terbaru
          </h2>
          <div className="tabel-wrap">
            <table>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Pelanggan</th>
                  <th>Layanan</th>
                  <th>Total</th>
                  <th>Pembayaran</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody id="terbaru">
                {terbaru.length ? (
                  terbaru.map((p) => (
                    <tr key={p.no}>
                      <td>
                        <b>#{p.no}</b>
                      </td>
                      <td>{p.nama}</td>
                      <td>{p.layanan}</td>
                      <td>{rp(p.totalAkhir ?? p.total ?? 0)}</td>
                      <td>
                        <span className={`lencana ${p.lunas ? 's4' : 's0'}`}>
                          {p.lunas ? 'Lunas' : p.beratAktual != null ? 'Belum Lunas' : 'Belum Ditimbang'}
                        </span>
                      </td>
                      <td>
                        <span className={`lencana s${STATUS.indexOf(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="kosong">
                      Belum ada pesanan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel">
          <h2 className="panel-judul">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            Ringkasan status
          </h2>
          <div id="bar">
            {STATUS.map((s, i) => {
              const n = data.filter((p) => p.status === s).length;
              const width = data.length ? (n / data.length) * 100 : 0;
              return (
                <div key={s} className="bar-baris">
                  <span>{s}</span>
                  <div className="batang">
                    <i className={`s${i}`} style={{ width: `${width}%` }} />
                  </div>
                  <b>{n}</b>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
