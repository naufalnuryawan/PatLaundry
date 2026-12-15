import { useEffect } from 'react';
import { Navigate, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { WAJIB_LOGIN } from '../utils/storage';

export default function AdminLayout({ title, subtitle, pageTitle, children }) {
  const navigate = useNavigate();
  const { user, authLoading, logout } = useAuth();

  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  if (authLoading) {
    return null;
  }

  if (WAJIB_LOGIN && user?.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="admin-shell">
      <aside className="samping">
        <div className="logo">
          Pat<span>Laundry</span>
          <small>Admin Panel</small>
        </div>
        <nav>
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => (isActive ? 'aktif' : '')}
          >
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
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/admin/pesanan"
            className={({ isActive }) => (isActive ? 'aktif' : '')}
          >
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
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <path d="M9 12h6" />
              <path d="M9 16h4" />
            </svg>
            <span>Pesanan</span>
          </NavLink>
          <NavLink
            to="/admin/layanan"
            className={({ isActive }) => (isActive ? 'aktif' : '')}
          >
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
              <path d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 8.3l5-.7z" />
            </svg>
            <span>Layanan</span>
          </NavLink>
          <NavLink
            to="/admin/users"
            className={({ isActive }) => (isActive ? 'aktif' : '')}
          >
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
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Kelola User</span>
          </NavLink>
        </nav>
        <button className="keluar" type="button" data-logout="" onClick={handleLogout}>
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Keluar</span>
        </button>
      </aside>
      <div className="isi">
        <div className="atas">
          <div>
            <h1>{title}</h1>
            <p className="sub">{subtitle}</p>
          </div>
          <div className="akun">
            <span className="avatar">
              {(user?.nama || 'A').charAt(0).toUpperCase()}
            </span>
            <span>{user?.nama || 'Admin'}</span>
          </div>
        </div>
        <main>{children}</main>
      </div>
    </div>
  );
}
