import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { KURIR, rp, STATUS } from '../utils/storage';

const STATUS_CARD_ICONS = [
  // Semua pesanan
  <svg key="all" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
    <rect x="9" y="3" width="6" height="4" rx="1" />
  </svg>,
  // Pesanan Diterima
  <svg key="s0" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>,
  // Sedang Diproses
  <svg key="s1" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15 14" />
  </svg>,
  // Selesai & Packing
  <svg key="s2" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>,
  // Siap Dikirim
  <svg key="s3" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 7h12v9H2zM14 10h4l4 3v3h-8z" />
    <circle cx="7" cy="18" r="2" />
    <circle cx="17" cy="18" r="2" />
  </svg>,
  // Selesai
  <svg key="s4" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>,
];

export default function AdminPesananPage() {
  const navigate = useNavigate();
  const { clearUser } = useAuth();
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState('');
  const [cari, setCari] = useState('');
  const [draftBerat, setDraftBerat] = useState({});
  const [pesanError, setPesanError] = useState('');
  const [busyNo, setBusyNo] = useState(null);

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
    window.addEventListener('focus', fetchPesanan);
    return () => window.removeEventListener('focus', fetchPesanan);
  }, [fetchPesanan]);

  const patchOrder = async (no, body) => {
    setPesanError('');
    setBusyNo(no);
    try {
      const updated = await apiRequest(`/api/pesanan/${encodeURIComponent(no)}`, {
        method: 'PATCH',
        body,
      });
      setData((prev) => prev.map((p) => (p.no === no ? updated : p)));
      return updated;
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        clearUser();
        navigate('/login');
      } else {
        setPesanError(err.message || 'Gagal memperbarui pesanan.');
      }
      return null;
    } finally {
      setBusyNo(null);
    }
  };

  const handleBeratChange = (no, rawVal) => {
    setDraftBerat((prev) => ({ ...prev, [no]: rawVal }));
  };

  const commitBerat = async (p) => {
    const rawVal = draftBerat[p.no];
    if (rawVal === undefined) return;
    const b = parseFloat(rawVal);
    const nextBerat = Number.isFinite(b) && b > 0 ? b : null;

    setDraftBerat((prev) => {
      const copy = { ...prev };
      delete copy[p.no];
      return copy;
    });

    if (nextBerat === (p.beratAktual ?? null)) return;
    await patchOrder(p.no, { beratAktual: nextBerat });
  };

  const handleLunas = async (p) => {
    const rawDraft = draftBerat[p.no];
    const parsedDraft = rawDraft !== undefined ? parseFloat(rawDraft) : NaN;
    const payload = { lunas: !p.lunas };

    if (Number.isFinite(parsedDraft) && parsedDraft > 0 && parsedDraft !== p.beratAktual) {
      payload.beratAktual = parsedDraft;
    }

    const updated = await patchOrder(p.no, payload);
    if (updated && rawDraft !== undefined) {
      setDraftBerat((prev) => {
        const copy = { ...prev };
        delete copy[p.no];
        return copy;
      });
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Kembalikan data pesanan ke contoh awal?')) return;
    try {
      const list = await apiRequest('/api/pesanan/reset', { method: 'POST' });
      if (Array.isArray(list)) setData(list);
      setDraftBerat({});
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        clearUser();
        navigate('/login');
      }
    }
  };

  const kata = cari.toLowerCase().trim();
  const tampil = data
    .filter(
      (p) =>
        (!filter || p.status === filter) &&
        (!kata || (p.no + ' ' + p.nama).toLowerCase().includes(kata))
    )
    .reverse();

  return (
    <AdminLayout
      title="Kelola Pesanan"
      subtitle="Tugaskan kurir, isi berat aktual, ubah status, dan tandai lunas."
      pageTitle="Kelola Pesanan | PatLaundry Admin"
    >
      <div className="statistik" id="statistik">
        <div className="kartu">
          <div className="kartu-atas">
            <b>{data.length}</b>
            <span className="kartu-ikon">{STATUS_CARD_ICONS[0]}</span>
          </div>
          <span>Semua pesanan</span>
        </div>
        {STATUS.map((s, idx) => (
          <div key={s} className="kartu">
            <div className="kartu-atas">
              <b>{data.filter((p) => p.status === s).length}</b>
              <span className="kartu-ikon">{STATUS_CARD_ICONS[idx + 1]}</span>
            </div>
            <span>{s}</span>
          </div>
        ))}
      </div>
      <div className="bar">
        <div className="cari-box">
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
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="cari"
            type="search"
            placeholder="Cari nama atau nomor pesanan"
            aria-label="Cari pesanan"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
          />
        </div>
        <label htmlFor="filter" className="filter-label">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Status:
        </label>
        <select id="filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">Semua status</option>
          {STATUS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className="btn garis btn-ikon" id="reset" type="button" onClick={handleReset}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          Reset
        </button>
      </div>
      {pesanError && (
        <div className="alert-modern alert-error" role="alert">
          <span className="alert-modern-text">{pesanError}</span>
          <button
            type="button"
            className="alert-modern-close"
            onClick={() => setPesanError('')}
            aria-label="Tutup pesan error"
          >
            &times;
          </button>
        </div>
      )}
      <div className="tabel-wrap lebar">
        <table>
          <thead>
            <tr>
              <th>No. Pesanan</th>
              <th>Pelanggan</th>
              <th>Layanan</th>
              <th>Antar/Jemput</th>
              <th>Kurir</th>
              <th>Status</th>
              <th>Berat aktual &amp; pembayaran</th>
            </tr>
          </thead>
          <tbody id="isi">
            {tampil.length ? (
              tampil.map((p) => {
                const weightVal =
                  draftBerat[p.no] !== undefined
                    ? draftBerat[p.no]
                    : p.beratAktual != null
                    ? String(p.beratAktual)
                    : '';
                const parsedWeight = parseFloat(weightVal);
                const hasValidWeight = Number.isFinite(parsedWeight) && parsedWeight > 0;
                return (
                  <tr key={p.no}>
                    <td>
                      <b>#{p.no}</b>
                    </td>
                    <td>
                      {p.nama}
                      <small>{p.alamat}</small>
                    </td>
                    <td>
                      {p.layanan}
                      <small>
                        {p.berat} kg &middot; {rp(p.total)}
                      </small>
                    </td>
                    <td>
                      {p.antar}
                      {p.ongkir > 0 && (
                        <small>
                          Ongkir {rp(p.ongkir)} ({Number(p.jarakKm || 0).toFixed(1)} km)
                        </small>
                      )}
                    </td>
                    <td>
                      <select
                        data-no={p.no}
                        data-f="kurir"
                        disabled={p.antar === 'Antar Mandiri'}
                        aria-label={`Kurir untuk ${p.no}`}
                        value={p.kurir || ''}
                        onChange={(e) => patchOrder(p.no, { kurir: e.target.value })}
                      >
                        <option value="">Belum ditugaskan</option>
                        {KURIR.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        className={`st s${STATUS.indexOf(p.status)}`}
                        data-no={p.no}
                        data-f="status"
                        aria-label={`Status ${p.no}`}
                        value={p.status}
                        onChange={(e) => patchOrder(p.no, { status: e.target.value })}
                      >
                        {STATUS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="berat-input">
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={weightVal}
                          data-no={p.no}
                          data-f="beratAktual"
                          placeholder="kg"
                          aria-label={`Berat aktual ${p.no}`}
                          onChange={(e) => handleBeratChange(p.no, e.target.value)}
                          onBlur={() => commitBerat(p)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.currentTarget.blur();
                            }
                          }}
                        />
                        <span>kg</span>
                      </div>
                      <small>
                        {p.totalAkhir ? 'Tagihan ' + rp(p.totalAkhir) : 'Belum ditimbang'}
                      </small>
                      <button
                        className={`btn btn-ikon ${p.lunas ? '' : 'garis'}`}
                        style={{ padding: '5px 10px', marginTop: '4px' }}
                        type="button"
                        data-lunas={p.no}
                        disabled={!hasValidWeight || busyNo === p.no}
                        title={
                          hasValidWeight
                            ? p.lunas
                              ? 'Batalkan status lunas'
                              : 'Tandai pesanan ini lunas'
                            : 'Isi berat aktual terlebih dahulu'
                        }
                        onClick={() => handleLunas(p)}
                      >
                        {p.lunas ? (
                          <>
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            Lunas
                          </>
                        ) : (
                          'Tandai lunas'
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="kosong">
                  Belum ada pesanan dengan status ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
