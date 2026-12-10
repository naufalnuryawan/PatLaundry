import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

export default function AdminLayananPage() {
  const navigate = useNavigate();
  const { clearUser } = useAuth();
  const [data, setData] = useState([]);
  const [nama, setNama] = useState('');
  const [harga, setHarga] = useState('');
  const [estimasi, setEstimasi] = useState('');

  const fetchLayanan = useCallback(async () => {
    try {
      const list = await apiRequest('/api/layanan');
      if (Array.isArray(list)) {
        setData(list);
      }
    } catch {
      // ignore fetch error
    }
  }, []);

  useEffect(() => {
    fetchLayanan();
  }, [fetchLayanan]);

  const handleHargaChange = async (id, val) => {
    const hargaBaru = Math.max(0, +val || 0);
    setData((prev) => prev.map((l) => (l.id === id ? { ...l, harga: hargaBaru } : l)));
    try {
      const updated = await apiRequest(`/api/layanan/${id}`, {
        method: 'PATCH',
        body: { harga: hargaBaru },
      });
      setData((prev) => prev.map((l) => (l.id === id ? updated : l)));
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        clearUser();
        navigate('/login');
      }
    }
  };

  const handleHapus = async (id) => {
    if (!window.confirm('Hapus layanan ini?')) return;
    try {
      await apiRequest(`/api/layanan/${id}`, { method: 'DELETE' });
      setData((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        clearUser();
        navigate('/login');
      }
    }
  };

  const handleTambah = async (e) => {
    e.preventDefault();
    try {
      const created = await apiRequest('/api/layanan', {
        method: 'POST',
        body: {
          nama: nama.trim(),
          harga: +harga,
          estimasi: estimasi.trim() || '-',
        },
      });
      setData((prev) => [...prev, created]);
      setNama('');
      setHarga('');
      setEstimasi('');
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        clearUser();
        navigate('/login');
      }
    }
  };

  return (
    <AdminLayout
      title="Kelola Layanan"
      subtitle="Ubah harga per kg, tambah, atau hapus paket cuci."
      pageTitle="Kelola Layanan | PatLaundry Admin"
    >
      <section className="panel layanan-panel">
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
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
          Tambah Layanan Baru
        </h2>
        <form className="form-tambah" id="form-tambah" onSubmit={handleTambah}>
          <input
            id="nama"
            placeholder="Nama layanan"
            required
            aria-label="Nama layanan"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
          <input
            id="harga"
            type="number"
            min="0"
            step="500"
            placeholder="Harga per kg"
            required
            aria-label="Harga per kg"
            value={harga}
            onChange={(e) => setHarga(e.target.value)}
          />
          <input
            id="estimasi"
            placeholder="Estimasi, mis. 2 hari"
            aria-label="Estimasi selesai"
            value={estimasi}
            onChange={(e) => setEstimasi(e.target.value)}
          />
          <button className="btn btn-ikon" type="submit">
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
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Tambah layanan
          </button>
        </form>
      </section>
      <div className="tabel-wrap">
        <table>
          <thead>
            <tr>
              <th>Layanan</th>
              <th>Harga</th>
              <th>Estimasi</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody id="isi">
            {data.length ? (
              data.map((l) => (
                <tr key={l.id}>
                  <td>
                    <div className="layanan-nama">
                      <span className="layanan-ikon">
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
                          <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
                        </svg>
                      </span>
                      <b>{l.nama}</b>
                    </div>
                  </td>
                  <td>
                    <div className="harga-input">
                      <input
                        type="number"
                        min="0"
                        step="500"
                        value={l.harga}
                        data-id={l.id}
                        aria-label={`Harga ${l.nama} per kg`}
                        onChange={(e) => handleHargaChange(l.id, e.target.value)}
                      />
                      <span>/kg</span>
                    </div>
                  </td>
                  <td>{l.estimasi}</td>
                  <td>
                    <button
                      className="btn bahaya btn-ikon"
                      type="button"
                      data-hapus={l.id}
                      onClick={() => handleHapus(l.id)}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                      </svg>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="kosong">
                  Belum ada layanan. Tambahkan lewat form di atas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
