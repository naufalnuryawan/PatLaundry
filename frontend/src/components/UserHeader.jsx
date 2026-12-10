import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function useHeaderIndicator(headerRef, navRef, deps = []) {
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const gulir = () => {
      const tinggi = document.documentElement.scrollHeight - window.innerHeight;
      header.classList.toggle('melayang', window.scrollY > 8);
      header.style.setProperty('--gulir', (tinggi > 0 ? (window.scrollY / tinggi) * 100 : 0) + '%');
    };
    window.addEventListener('scroll', gulir, { passive: true });
    gulir();

    const nav = navRef.current;
    if (!nav) {
      return () => window.removeEventListener('scroll', gulir);
    }

    let penanda = nav.querySelector('.penanda');
    if (!penanda) {
      penanda = document.createElement('span');
      penanda.className = 'penanda';
      nav.appendChild(penanda);
    }

    const aktif = () => nav.querySelector('a.aktif');
    const ke = (a) => {
      penanda.style.opacity = a ? 1 : 0;
      if (!a) return;
      penanda.style.width = a.offsetWidth + 'px';
      penanda.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    };

    const links = Array.from(nav.querySelectorAll('a'));
    const cleanups = [];
    links.forEach((a) => {
      const onEnter = () => ke(a);
      const onFocus = () => ke(a);
      const onBlur = () => ke(aktif());
      a.addEventListener('mouseenter', onEnter);
      a.addEventListener('focus', onFocus);
      a.addEventListener('blur', onBlur);
      cleanups.push(() => {
        a.removeEventListener('mouseenter', onEnter);
        a.removeEventListener('focus', onFocus);
        a.removeEventListener('blur', onBlur);
      });
    });

    const onLeave = () => ke(aktif());
    const onResize = () => ke(aktif());
    const onLoad = () => ke(aktif());
    nav.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', onResize);
    window.addEventListener('load', onLoad);

    const mo = new MutationObserver(() => ke(aktif()));
    mo.observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });

    ke(aktif());

    return () => {
      window.removeEventListener('scroll', gulir);
      nav.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onLoad);
      mo.disconnect();
      cleanups.forEach((fn) => fn());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export default function UserHeader({ showOrderBtn = false }) {
  const headerRef = useRef(null);
  const navRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  useHeaderIndicator(headerRef, navRef, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header ref={headerRef}>
      <div className="logo">
        Pat<span>Laundry</span>
      </div>
      <nav ref={navRef}>
        <NavLink to="/beranda" className={({ isActive }) => (isActive ? 'aktif' : '')}>
          Beranda
        </NavLink>
        <NavLink to="/pemesanan" className={({ isActive }) => (isActive ? 'aktif' : '')}>
          Pesan
        </NavLink>
        <NavLink to="/status" className={({ isActive }) => (isActive ? 'aktif' : '')}>
          Status
        </NavLink>
      </nav>
      <div className="kanan">
        {showOrderBtn && (
          <Link className="btn" to="/pemesanan">
            Pesan Sekarang
          </Link>
        )}
        <button className="btn garis" data-logout="" type="button" onClick={handleLogout}>
          Keluar
        </button>
      </div>
    </header>
  );
}
