// Tombol akun mengikuti status login.
const role = localStorage.getItem('lk_role');
const masuk = document.getElementById('masuk');
if (role === 'pelanggan') { masuk.href = 'beranda.html'; masuk.textContent = 'Akun Saya'; }
else if (localStorage.getItem('lk_admin') === '1') { masuk.href = 'admin/admin-pesanan.html'; masuk.textContent = 'Dashboard Admin'; }

// Harga mulai dari: diambil dari data layanan (ikut berubah kalau admin mengubah harga).
let mulai = 5000;
try {
  const d = JSON.parse(localStorage.getItem('lk_layanan'));
  if (Array.isArray(d) && d.length) mulai = Math.min(...d.map(l => +l.harga || mulai));
} catch (e) {}
document.getElementById('mulai').textContent = 'Rp ' + mulai.toLocaleString('id-ID') + ' / kg';

// Menu navbar menyorot bagian yang sedang dilihat.
const links = [...document.querySelectorAll('.top nav a')];
const bagian = links.map(a => document.querySelector(a.getAttribute('href')));
const sorot = () => {
  let terbaik = 0, atas = -Infinity;
  bagian.forEach((s, k) => {
    const t = s.getBoundingClientRect().top;
    if (t <= 120 && t > atas) { terbaik = k; atas = t; }
  });
  links.forEach((a, k) => a.classList.toggle('aktif', k === terbaik));
};
addEventListener('scroll', sorot);
sorot();

// Animasi muncul saat di-scroll (dilewati kalau pengguna memilih mengurangi animasi).
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(daftar => daftar.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add('tampil');
    setTimeout(() => { el.classList.remove('reveal', 'tampil'); el.style.transitionDelay = ''; }, 1000);
    io.unobserve(el);
  }), { threshold: 0.15 });
  document.querySelectorAll('.hero2 > *, .judul-tengah, .fitur-grid .kartu, .langkah .kartu, .strip, .cta').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4) * 80 + 'ms';
    io.observe(el);
  });
}

// ===== Navbar interaktif: penanda geser, bayangan & garis kemajuan saat scroll =====
(function () {
  const header = document.querySelector('header');
  if (!header) return;
  const gulir = () => {
    const tinggi = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('melayang', scrollY > 8);
    header.style.setProperty('--gulir', (tinggi > 0 ? scrollY / tinggi * 100 : 0) + '%');
  };
  addEventListener('scroll', gulir, { passive: true });
  gulir();
  const nav = header.querySelector('nav');
  if (!nav) return;
  const penanda = document.createElement('span');
  penanda.className = 'penanda';
  nav.appendChild(penanda);
  const aktif = () => nav.querySelector('a.aktif');
  const ke = a => {
    penanda.style.opacity = a ? 1 : 0;
    if (!a) return;
    penanda.style.width = a.offsetWidth + 'px';
    penanda.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  };
  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('mouseenter', () => ke(a));
    a.addEventListener('focus', () => ke(a));
    a.addEventListener('blur', () => ke(aktif()));
  });
  nav.addEventListener('mouseleave', () => ke(aktif()));
  new MutationObserver(() => ke(aktif())).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', () => ke(aktif()));
  addEventListener('load', () => ke(aktif()));
  ke(aktif());
})();