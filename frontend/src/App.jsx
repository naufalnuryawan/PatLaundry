import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import BerandaPage from './pages/BerandaPage';
import PemesananPage from './pages/PemesananPage';
import StatusPage from './pages/StatusPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminPesananPage from './pages/AdminPesananPage';
import AdminLayananPage from './pages/AdminLayananPage';
import AdminUsersPage from './pages/AdminUsersPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/index.html" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login.html" element={<LoginPage />} />
          <Route path="/beranda" element={<BerandaPage />} />
          <Route path="/beranda.html" element={<BerandaPage />} />
          <Route path="/pemesanan" element={<PemesananPage />} />
          <Route path="/pemesanan.html" element={<PemesananPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/status.html" element={<StatusPage />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/admin-dashboard.html" element={<AdminDashboardPage />} />
          <Route path="/admin/pesanan" element={<AdminPesananPage />} />
          <Route path="/admin/admin-pesanan.html" element={<AdminPesananPage />} />
          <Route path="/admin/layanan" element={<AdminLayananPage />} />
          <Route path="/admin/admin-layanan.html" element={<AdminLayananPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
