import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

function UsersIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function UserIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function ShieldIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function UserPlusIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  );
}

function SearchIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function FilterIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

function RefreshIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

function EditIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function SwapIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function KeyIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  );
}

function TrashIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

function CheckCircleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function AlertTriangleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function CloseIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function EyeIcon({ open, size = 16 }) {
  if (open) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function MailIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}

function CalendarIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

const INITIAL_FORM = {
  nama: '',
  email: '',
  sandi: '',
  role: 'pelanggan',
};

export default function AdminUsersPage() {
  const navigate = useNavigate();
  const { user: currentUser, clearUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cari, setCari] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [pesan, setPesan] = useState('');
  const [pesanType, setPesanType] = useState('success');

  // Add / Edit User modal
  const [userModal, setUserModal] = useState({ open: false, mode: 'add', userId: null });
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [showSandi, setShowSandi] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reset Password modal
  const [passwordModal, setPasswordModal] = useState({ open: false, user: null });
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Confirmation modal (role change or delete)
  const [confirmModal, setConfirmModal] = useState({ open: false, type: null, user: null, nextRole: null });
  const [confirmBusy, setConfirmBusy] = useState(false);

  const showPesan = useCallback((text, type = 'success') => {
    setPesan(text);
    setPesanType(type);
  }, []);

  useEffect(() => {
    if (!pesan) return undefined;
    const timer = setTimeout(() => setPesan(''), 5000);
    return () => clearTimeout(timer);
  }, [pesan]);

  const handleAuthError = useCallback(
    (err) => {
      if (err?.status === 401 || err?.status === 403) {
        clearUser();
        navigate('/login');
        return true;
      }
      return false;
    },
    [clearUser, navigate]
  );

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/api/users');
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (err) {
      if (!handleAuthError(err)) {
        showPesan(err.message || 'Gagal memuat data user.', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [handleAuthError, showPesan]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const adminCount = useMemo(
    () => users.filter((u) => (u.role || 'pelanggan') === 'admin').length,
    [users]
  );
  const pelangganCount = useMemo(
    () => users.filter((u) => (u.role || 'pelanggan') !== 'admin').length,
    [users]
  );

  const filteredUsers = useMemo(() => {
    const q = cari.toLowerCase().trim();
    return users.filter((u) => {
      const role = u.role || 'pelanggan';
      const matchesRole = !roleFilter || role === roleFilter;
      const matchesSearch =
        !q || `${u.nama} ${u.email}`.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [users, cari, roleFilter]);

  const openAddModal = (defaultRole = 'pelanggan') => {
    setFormData({ ...INITIAL_FORM, role: defaultRole });
    setShowSandi(false);
    setFormError('');
    setUserModal({ open: true, mode: 'add', userId: null });
  };

  const openEditModal = (u) => {
    setFormData({
      nama: u.nama || '',
      email: u.email || '',
      sandi: '',
      role: u.role || 'pelanggan',
    });
    setShowSandi(false);
    setFormError('');
    setUserModal({ open: true, mode: 'edit', userId: u.id });
  };

  const closeUserModal = () => {
    if (submitting) return;
    setUserModal({ open: false, mode: 'add', userId: null });
    setFormError('');
  };

  const handleSubmitUser = async (e) => {
    e.preventDefault();
    setFormError('');

    const nama = formData.nama.trim();
    const email = formData.email.trim().toLowerCase();

    if (!nama || !email) {
      setFormError('Nama lengkap dan email wajib diisi.');
      return;
    }

    if (userModal.mode === 'add' && formData.sandi.length < 6) {
      setFormError('Password minimal 6 karakter.');
      return;
    }

    try {
      setSubmitting(true);
      if (userModal.mode === 'add') {
        const created = await apiRequest('/api/users', {
          method: 'POST',
          body: {
            nama,
            email,
            sandi: formData.sandi,
            role: formData.role,
          },
        });
        setUsers((prev) => [created, ...prev]);
        showPesan(
          `${formData.role === 'admin' ? 'Admin' : 'Pelanggan'} "${created.nama}" berhasil ditambahkan.`,
          'success'
        );
      } else {
        const updated = await apiRequest(`/api/users/${userModal.userId}`, {
          method: 'PATCH',
          body: {
            nama,
            email,
            role: formData.role,
          },
        });
        setUsers((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        showPesan(`Data user "${updated.nama}" berhasil diperbarui.`, 'success');
      }
      setUserModal({ open: false, mode: 'add', userId: null });
      setFormData(INITIAL_FORM);
    } catch (err) {
      if (!handleAuthError(err)) {
        setFormError(err.message || 'Gagal menyimpan data user.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const openPasswordModal = (u) => {
    setPasswordModal({ open: true, user: u });
    setNewPassword('');
    setShowNewPassword(false);
    setPasswordError('');
  };

  const closePasswordModal = () => {
    if (savingPassword) return;
    setPasswordModal({ open: false, user: null });
    setPasswordError('');
  };

  const handleSubmitPassword = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 6) {
      setPasswordError('Password baru minimal 6 karakter.');
      return;
    }

    try {
      setSavingPassword(true);
      await apiRequest(`/api/users/${passwordModal.user.id}/password`, {
        method: 'PATCH',
        body: { password: newPassword },
      });
      showPesan(
        `Password untuk "${passwordModal.user.nama}" berhasil diperbarui.`,
        'success'
      );
      setPasswordModal({ open: false, user: null });
      setNewPassword('');
    } catch (err) {
      if (!handleAuthError(err)) {
        setPasswordError(err.message || 'Gagal mengubah password.');
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const openRoleConfirm = (u) => {
    const currentRole = u.role || 'pelanggan';
    const nextRole = currentRole === 'admin' ? 'pelanggan' : 'admin';
    setConfirmModal({ open: true, type: 'role', user: u, nextRole });
  };

  const openDeleteConfirm = (u) => {
    setConfirmModal({ open: true, type: 'delete', user: u, nextRole: null });
  };

  const closeConfirmModal = () => {
    if (confirmBusy) return;
    setConfirmModal({ open: false, type: null, user: null, nextRole: null });
  };

  const handleConfirmAction = async () => {
    const { type, user: target, nextRole } = confirmModal;
    if (!target) return;

    try {
      setConfirmBusy(true);
      if (type === 'role') {
        const updated = await apiRequest(`/api/users/${target.id}/role`, {
          method: 'PATCH',
          body: { role: nextRole },
        });
        setUsers((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        showPesan(
          `Role "${target.nama}" berhasil diubah menjadi ${nextRole === 'admin' ? 'Admin' : 'Pelanggan'}.`,
          'success'
        );
      } else if (type === 'delete') {
        await apiRequest(`/api/users/${target.id}`, {
          method: 'DELETE',
        });
        setUsers((prev) => prev.filter((item) => item.id !== target.id));
        showPesan(`User "${target.nama}" berhasil dihapus.`, 'success');
      }
      setConfirmModal({ open: false, type: null, user: null, nextRole: null });
    } catch (err) {
      if (!handleAuthError(err)) {
        showPesan(err.message || 'Operasi gagal dijalankan.', 'error');
        setConfirmModal({ open: false, type: null, user: null, nextRole: null });
      }
    } finally {
      setConfirmBusy(false);
    }
  };

  const isEditingSelf =
    userModal.mode === 'edit' && userModal.userId === currentUser?.id;

  return (
    <AdminLayout
      title="Kelola User"
      subtitle="Tambah akun pelanggan atau admin, atur role, dan kelola akses."
      pageTitle="Kelola User | PatLaundry Admin"
    >
      {/* Ringkasan Statistik */}
      <div className="stat-grid user-stat-grid">
        <div className="stat biru">
          <span className="ikon-stat">
            <UsersIcon size={22} />
          </span>
          <div>
            <b>{users.length}</b>
            <span className="t">Total User</span>
          </div>
        </div>
        <div className="stat ungu">
          <span className="ikon-stat">
            <ShieldIcon size={22} />
          </span>
          <div>
            <b>{adminCount}</b>
            <span className="t">Admin</span>
          </div>
        </div>
        <div className="stat hijau">
          <span className="ikon-stat">
            <UserIcon size={22} />
          </span>
          <div>
            <b>{pelangganCount}</b>
            <span className="t">Pelanggan</span>
          </div>
        </div>
      </div>

      {/* Toolbar Pencarian, Filter & Tambah */}
      <div className="bar user-bar">
        <div className="cari-box">
          <SearchIcon size={16} />
          <input
            type="search"
            placeholder="Cari nama atau email user..."
            aria-label="Cari user"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
          />
        </div>
        <label htmlFor="filter-role" className="filter-label">
          <FilterIcon size={15} />
          Role:
        </label>
        <select
          id="filter-role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">Semua role</option>
          <option value="admin">Admin</option>
          <option value="pelanggan">Pelanggan</option>
        </select>
        <button
          className="btn garis btn-ikon"
          type="button"
          onClick={loadUsers}
          disabled={loading}
          title="Muat ulang data user"
        >
          <RefreshIcon size={15} />
          Muat Ulang
        </button>
        <div className="user-add-group">
          <button
            className="btn garis btn-ikon"
            type="button"
            onClick={() => openAddModal('admin')}
          >
            <ShieldIcon size={16} />
            Tambah Admin
          </button>
          <button
            className="btn btn-ikon"
            type="button"
            onClick={() => openAddModal('pelanggan')}
          >
            <UserPlusIcon size={16} />
            Tambah User
          </button>
        </div>
      </div>

      {/* Notifikasi */}
      {pesan && (
        <div className={`alert-modern alert-${pesanType}`} role="status">
          <span className="alert-modern-icon">
            {pesanType === 'success' ? (
              <CheckCircleIcon size={18} />
            ) : (
              <AlertTriangleIcon size={18} />
            )}
          </span>
          <span className="alert-modern-text">{pesan}</span>
          <button
            type="button"
            className="alert-modern-close"
            onClick={() => setPesan('')}
            aria-label="Tutup notifikasi"
          >
            <CloseIcon size={15} />
          </button>
        </div>
      )}

      {/* Tabel User */}
      <div className="tabel-wrap">
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner" />
            <p>Memuat data user...</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Terdaftar</th>
                <th className="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => {
                  const role = u.role || 'pelanggan';
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="user-cell">
                          <div
                            className={`user-avatar ${
                              role === 'admin' ? 'avatar-admin' : 'avatar-pelanggan'
                            }`}
                          >
                            {(u.nama || '?').charAt(0).toUpperCase()}
                          </div>
                          <div className="user-info">
                            <div className="user-nama-row">
                              <span className="user-nama">{u.nama}</span>
                              {isSelf && <span className="self-pill">Akun Anda</span>}
                            </div>
                            <div className="user-email">
                              <MailIcon size={13} />
                              <span>{u.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`role-badge role-${role}`}>
                          {role === 'admin' ? (
                            <ShieldIcon size={14} />
                          ) : (
                            <UserIcon size={14} />
                          )}
                          <span>{role === 'admin' ? 'Admin' : 'Pelanggan'}</span>
                        </span>
                      </td>
                      <td>
                        <span className="date-cell">
                          <CalendarIcon size={14} />
                          <span>
                            {u.createdAt
                              ? new Date(u.createdAt).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : '-'}
                          </span>
                        </span>
                      </td>
                      <td>
                        <div className="aksi-buttons">
                          <button
                            type="button"
                            className="btn btn-sm garis btn-ikon"
                            onClick={() => openEditModal(u)}
                            title="Edit nama, email, atau role"
                          >
                            <EditIcon size={14} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm garis btn-ikon"
                            onClick={() => openRoleConfirm(u)}
                            disabled={isSelf}
                            title={
                              isSelf
                                ? 'Tidak bisa mengubah role akun sendiri'
                                : role === 'admin'
                                ? 'Ubah menjadi Pelanggan'
                                : 'Jadikan Admin'
                            }
                          >
                            <SwapIcon size={14} />
                            <span>{role === 'admin' ? 'Pelanggan' : 'Admin'}</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-ikon btn-amber"
                            onClick={() => openPasswordModal(u)}
                            title="Reset password user"
                          >
                            <KeyIcon size={14} />
                            <span>Password</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm bahaya btn-ikon"
                            onClick={() => openDeleteConfirm(u)}
                            disabled={isSelf}
                            title={
                              isSelf ? 'Tidak bisa menghapus akun sendiri' : 'Hapus user'
                            }
                          >
                            <TrashIcon size={14} />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4}>
                    <div className="empty-state">
                      <div className="empty-icon-box">
                        <UsersIcon size={28} />
                      </div>
                      <p>
                        {cari || roleFilter
                          ? 'Tidak ada user yang cocok dengan filter pencarian.'
                          : 'Belum ada user terdaftar.'}
                      </p>
                      {(cari || roleFilter) && (
                        <button
                          type="button"
                          className="btn garis btn-sm"
                          onClick={() => {
                            setCari('');
                            setRoleFilter('');
                          }}
                        >
                          Reset Filter
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Tambah / Edit User */}
      {userModal.open && (
        <div className="modal-overlay" onClick={closeUserModal}>
          <div
            className="modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title-wrap">
                <span className="modal-title-icon">
                  {userModal.mode === 'add' ? (
                    formData.role === 'admin' ? (
                      <ShieldIcon size={20} />
                    ) : (
                      <UserPlusIcon size={20} />
                    )
                  ) : (
                    <EditIcon size={20} />
                  )}
                </span>
                <div>
                  <h2 id="user-modal-title">
                    {userModal.mode === 'add'
                      ? formData.role === 'admin'
                        ? 'Tambah Admin Baru'
                        : 'Tambah User Baru'
                      : 'Edit Data User'}
                  </h2>
                  <p className="modal-subtitle">
                    {userModal.mode === 'add'
                      ? 'Buat akun pelanggan atau administrator baru.'
                      : 'Perbarui informasi akun dan hak akses.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={closeUserModal}
                aria-label="Tutup modal"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitUser}>
              {formError && (
                <div className="alert-modern alert-error modal-alert" role="alert">
                  <span className="alert-modern-icon">
                    <AlertTriangleIcon size={17} />
                  </span>
                  <span className="alert-modern-text">{formError}</span>
                </div>
              )}

              <div className="form-group">
                <label>Tipe Akun (Role)</label>
                <div className="role-selector">
                  <button
                    type="button"
                    disabled={isEditingSelf}
                    className={`role-option ${
                      formData.role === 'pelanggan' ? 'active' : ''
                    }`}
                    onClick={() => setFormData({ ...formData, role: 'pelanggan' })}
                  >
                    <span className="role-option-icon">
                      <UserIcon size={18} />
                    </span>
                    <span className="role-option-text">
                      <strong>Pelanggan</strong>
                      <small>Pesan &amp; lacak cucian</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={isEditingSelf}
                    className={`role-option ${
                      formData.role === 'admin' ? 'active' : ''
                    }`}
                    onClick={() => setFormData({ ...formData, role: 'admin' })}
                  >
                    <span className="role-option-icon">
                      <ShieldIcon size={18} />
                    </span>
                    <span className="role-option-text">
                      <strong>Admin</strong>
                      <small>Akses penuh panel admin</small>
                    </span>
                  </button>
                </div>
                {isEditingSelf && (
                  <small className="field-hint">
                    Role akun yang sedang Anda gunakan tidak dapat diubah.
                  </small>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="user-nama">Nama Lengkap</label>
                <input
                  id="user-nama"
                  type="text"
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  placeholder="Masukkan nama lengkap"
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-email">Alamat Email</label>
                <input
                  id="user-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="nama@email.com"
                />
              </div>

              {userModal.mode === 'add' && (
                <div className="form-group">
                  <label htmlFor="user-sandi">Password</label>
                  <div className="password-field">
                    <input
                      id="user-sandi"
                      type={showSandi ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={formData.sandi}
                      onChange={(e) => setFormData({ ...formData, sandi: e.target.value })}
                      placeholder="Minimal 6 karakter"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowSandi((prev) => !prev)}
                      aria-label={showSandi ? 'Sembunyikan password' : 'Lihat password'}
                    >
                      <EyeIcon open={showSandi} size={16} />
                    </button>
                  </div>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn garis"
                  onClick={closeUserModal}
                  disabled={submitting}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-ikon" disabled={submitting}>
                  {userModal.mode === 'add' ? (
                    <>
                      {formData.role === 'admin' ? (
                        <ShieldIcon size={16} />
                      ) : (
                        <UserPlusIcon size={16} />
                      )}
                      <span>
                        {submitting
                          ? 'Menyimpan...'
                          : formData.role === 'admin'
                          ? 'Simpan Admin'
                          : 'Simpan User'}
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircleIcon size={16} />
                      <span>{submitting ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Reset Password */}
      {passwordModal.open && passwordModal.user && (
        <div className="modal-overlay" onClick={closePasswordModal}>
          <div
            className="modal-content modal-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="password-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title-wrap">
                <span className="modal-title-icon modal-icon-amber">
                  <KeyIcon size={20} />
                </span>
                <div>
                  <h2 id="password-modal-title">Reset Password</h2>
                  <p className="modal-subtitle">
                    {passwordModal.user.nama} ({passwordModal.user.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={closePasswordModal}
                aria-label="Tutup modal"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitPassword}>
              {passwordError && (
                <div className="alert-modern alert-error modal-alert" role="alert">
                  <span className="alert-modern-icon">
                    <AlertTriangleIcon size={17} />
                  </span>
                  <span className="alert-modern-text">{passwordError}</span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="reset-password-input">Password Baru</label>
                <div className="password-field">
                  <input
                    id="reset-password-input"
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    autoFocus
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={
                      showNewPassword ? 'Sembunyikan password' : 'Lihat password'
                    }
                  >
                    <EyeIcon open={showNewPassword} size={16} />
                  </button>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn garis"
                  onClick={closePasswordModal}
                  disabled={savingPassword}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-ikon" disabled={savingPassword}>
                  <KeyIcon size={15} />
                  <span>{savingPassword ? 'Menyimpan...' : 'Ubah Password'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus / Ubah Role */}
      {confirmModal.open && confirmModal.user && (
        <div className="modal-overlay" onClick={closeConfirmModal}>
          <div
            className="modal-content modal-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title-wrap">
                <span
                  className={`modal-title-icon ${
                    confirmModal.type === 'delete' ? 'modal-icon-danger' : ''
                  }`}
                >
                  {confirmModal.type === 'delete' ? (
                    <AlertTriangleIcon size={20} />
                  ) : (
                    <SwapIcon size={20} />
                  )}
                </span>
                <div>
                  <h2 id="confirm-modal-title">
                    {confirmModal.type === 'delete' ? 'Hapus User' : 'Ubah Role User'}
                  </h2>
                  <p className="modal-subtitle">{confirmModal.user.email}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={closeConfirmModal}
                aria-label="Tutup modal"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="modal-body-confirm">
              {confirmModal.type === 'delete' ? (
                <p>
                  Apakah Anda yakin ingin menghapus user{' '}
                  <strong>{confirmModal.user.nama}</strong>? Tindakan ini tidak dapat
                  dibatalkan.
                </p>
              ) : (
                <p>
                  Ubah role <strong>{confirmModal.user.nama}</strong> menjadi{' '}
                  <strong>
                    {confirmModal.nextRole === 'admin' ? 'Admin' : 'Pelanggan'}
                  </strong>
                  ?
                </p>
              )}
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn garis"
                  onClick={closeConfirmModal}
                  disabled={confirmBusy}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className={`btn btn-ikon ${
                    confirmModal.type === 'delete' ? 'btn-danger-solid' : ''
                  }`}
                  onClick={handleConfirmAction}
                  disabled={confirmBusy}
                >
                  {confirmModal.type === 'delete' ? (
                    <>
                      <TrashIcon size={15} />
                      <span>{confirmBusy ? 'Menghapus...' : 'Ya, Hapus'}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircleIcon size={15} />
                      <span>{confirmBusy ? 'Memproses...' : 'Ya, Ubah Role'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
