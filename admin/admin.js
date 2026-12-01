// ===== Pengaturan =====
// Ubah ke false kalau mau mencoba halaman admin tanpa login dulu.
const WAJIB_LOGIN = true;
if (WAJIB_LOGIN && localStorage.getItem('lk_admin') !== '1') {
  location.href = '../login.html';
}

// ===== Data & helper =====
const STATUS = ['Pesanan Diterima', 'Sedang Diproses', 'Selesai & Packing', 'Siap Dikirim', 'Selesai'];
const KURIR = ['Rian Permana', 'Dimas Saputra', 'Bagus Wijaya'];
const SEED_LAYANAN = [
  { id: 1, nama: 'Cuci Kering', harga: 7000, estimasi: '2 hari' },
  { id: 2, nama: 'Cuci + Setrika', harga: 10000, estimasi: '2 hari' },
  { id: 3, nama: 'Setrika', harga: 5000, estimasi: '1-2 hari' },
  { id: 4, nama: 'Express', harga: 15000, estimasi: '6-8 jam' }
];
const SEED_PESANAN = [
  { no: 'LK-2025-0891', nama: 'Budi Santoso', layanan: 'Cuci + Setrika', berat: 3.5, total: 35000, antar: 'Jemput & Antar', alamat: 'Jl. Cempaka Putih No. 12, Jakarta Pusat', kurir: 'Rian Permana', status: 'Sedang Diproses' },
  { no: 'LK-2025-0892', nama: 'Siti Rahma', layanan: 'Express', berat: 2, total: 30000, antar: 'Antar Mandiri', alamat: '-', kurir: '', status: 'Pesanan Diterima' },
  { no: 'LK-2025-0720', nama: 'Andi Wijaya', layanan: 'Cuci Kering', berat: 4, total: 28000, antar: 'Jemput & Antar', alamat: 'Jl. Melati No. 8, Jakarta Selatan', kurir: 'Dimas Saputra', status: 'Selesai' }
];
const $ = s => document.querySelector(s);
const rp = n => 'Rp' + Number(n).toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const save = (k, d) => localStorage.setItem(k, JSON.stringify(d));
function load(k, seed) {
  try { const d = JSON.parse(localStorage.getItem(k)); if (Array.isArray(d)) return d; } catch (e) {}
  save(k, seed);
  return seed;
}
function logout() {
  localStorage.removeItem('lk_admin');
  location.href = '../login.html';
}
document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', logout));

// ===== Halaman Pesanan =====
const bayarHtml = p => `<input type="number" min="0" step="0.1" value="${p.beratAktual != null ? p.beratAktual : ''}" data-no="${esc(p.no)}" data-f="beratAktual" placeholder="kg" aria-label="Berat aktual ${esc(p.no)}"> kg
  <small>${p.totalAkhir ? 'Tagihan ' + rp(p.totalAkhir) : 'Belum ditimbang'}</small>
  <button class="btn ${p.lunas ? '' : 'garis'}" style="padding:5px 10px;margin-top:4px" data-lunas="${esc(p.no)}" ${p.beratAktual ? '' : 'disabled'}>${p.lunas ? 'Lunas \u2713' : 'Tandai lunas'}</button>`;
function renderPesanan() {
  const data = load('lk_pesanan', SEED_PESANAN);
  const filter = $('#filter').value;
  $('#statistik').innerHTML =
    `<div class="kartu"><b>${data.length}</b><span>Semua pesanan</span></div>` +
    STATUS.map(s => `<div class="kartu"><b>${data.filter(p => p.status === s).length}</b><span>${s}</span></div>`).join('');
  const tampil = data.filter(p => !filter || p.status === filter).reverse(); // pesanan terbaru di atas
  $('#isi').innerHTML = tampil.length ? tampil.map(p => `
    <tr>
      <td><b>#${esc(p.no)}</b></td>
      <td>${esc(p.nama)}<small>${esc(p.alamat)}</small></td>
      <td>${esc(p.layanan)}<small>${p.berat} kg &middot; ${rp(p.total)}</small></td>
      <td>${esc(p.antar)}</td>
      <td><select data-no="${esc(p.no)}" data-f="kurir" ${p.antar === 'Antar Mandiri' ? 'disabled' : ''} aria-label="Kurir untuk ${esc(p.no)}">
        <option value="">Belum ditugaskan</option>
        ${KURIR.map(k => `<option ${k === p.kurir ? 'selected' : ''}>${k}</option>`).join('')}
      </select></td>
      <td><select data-no="${esc(p.no)}" data-f="status" aria-label="Status ${esc(p.no)}">
        ${STATUS.map(s => `<option ${s === p.status ? 'selected' : ''}>${s}</option>`).join('')}
      </select></td>
      <td>${bayarHtml(p)}</td>
    </tr>`).join('') : '<tr><td colspan="7" class="kosong">Belum ada pesanan dengan status ini.</td></tr>';
}
if (document.body.dataset.page === 'pesanan') {
  $('#filter').innerHTML = '<option value="">Semua status</option>' + STATUS.map(s => `<option>${s}</option>`).join('');
  $('#filter').addEventListener('change', renderPesanan);
  $('#isi').addEventListener('change', e => {
    const el = e.target.closest('[data-no]');
    if (!el) return;
    const data = load('lk_pesanan', SEED_PESANAN);
    const p = data.find(x => x.no === el.dataset.no);
    if (!p) return;
    if (el.dataset.f === 'beratAktual') {
      const b = parseFloat(el.value);
      p.beratAktual = b > 0 ? b : null;
      p.totalAkhir = b > 0 ? Math.round((p.harga || p.total / p.berat) * b) : null;
      if (!(b > 0)) p.lunas = false;
    } else p[el.dataset.f] = el.value;
    save('lk_pesanan', data);
    renderPesanan();
  });
  $('#isi').addEventListener('click', e => {
    const no = e.target.dataset.lunas;
    if (!no) return;
    const data = load('lk_pesanan', SEED_PESANAN);
    const p = data.find(x => x.no === no);
    if (p) { p.lunas = !p.lunas; save('lk_pesanan', data); renderPesanan(); }
  });
  $('#reset').addEventListener('click', () => {
    if (confirm('Kembalikan data pesanan ke contoh awal?')) { save('lk_pesanan', SEED_PESANAN); renderPesanan(); }
  });
  // Perbarui otomatis kalau pelanggan membuat pesanan di tab lain (browser yang sama).
  addEventListener('storage', e => { if (e.key === 'lk_pesanan' || e.key === null) renderPesanan(); });
  renderPesanan();
}

// ===== Halaman Layanan =====
function renderLayanan() {
  const data = load('lk_layanan', SEED_LAYANAN);
  $('#isi').innerHTML = data.length ? data.map(l => `
    <tr>
      <td><b>${esc(l.nama)}</b></td>
      <td><input type="number" min="0" step="500" value="${l.harga}" data-id="${l.id}" aria-label="Harga ${esc(l.nama)} per kg"> /kg</td>
      <td>${esc(l.estimasi)}</td>
      <td><button class="btn bahaya" data-hapus="${l.id}">Hapus</button></td>
    </tr>`).join('') : '<tr><td colspan="4" class="kosong">Belum ada layanan. Tambahkan lewat form di atas.</td></tr>';
}
if (document.body.dataset.page === 'layanan') {
  $('#isi').addEventListener('change', e => {
    if (!e.target.matches('input[data-id]')) return;
    const data = load('lk_layanan', SEED_LAYANAN);
    const l = data.find(x => x.id === +e.target.dataset.id);
    if (l) { l.harga = Math.max(0, +e.target.value || 0); save('lk_layanan', data); }
  });
  $('#isi').addEventListener('click', e => {
    const id = e.target.dataset.hapus;
    if (!id || !confirm('Hapus layanan ini?')) return;
    save('lk_layanan', load('lk_layanan', SEED_LAYANAN).filter(x => x.id !== +id));
    renderLayanan();
  });
  $('#form-tambah').addEventListener('submit', e => {
    e.preventDefault();
    const data = load('lk_layanan', SEED_LAYANAN);
    data.push({ id: Date.now(), nama: $('#nama').value.trim(), harga: +$('#harga').value, estimasi: $('#estimasi').value.trim() || '-' });
    save('lk_layanan', data);
    e.target.reset();
    renderLayanan();
  });
  renderLayanan();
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