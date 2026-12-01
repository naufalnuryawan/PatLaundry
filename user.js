// Ubah ke false kalau mau mencoba halaman pelanggan tanpa login dulu.
const WAJIB_LOGIN = true;

const $ = s => document.querySelector(s);
const rp = n => 'Rp' + Number(n).toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const save = (k, d) => localStorage.setItem(k, JSON.stringify(d));
function load(k, seed) {
  try { const d = JSON.parse(localStorage.getItem(k)); if (Array.isArray(d)) return d; } catch (e) {}
  save(k, seed);
  return seed;
}
const user = () => { try { return JSON.parse(localStorage.getItem('lk_user')) || {}; } catch (e) { return {}; } };
const STATUS = ['Pesanan Diterima', 'Sedang Diproses', 'Selesai & Packing', 'Siap Dikirim', 'Selesai'];
const SEED_LAYANAN = [
  { id: 1, nama: 'Cuci Kering', harga: 7000, estimasi: '2 hari' },
  { id: 2, nama: 'Cuci + Setrika', harga: 10000, estimasi: '2 hari' },
  { id: 3, nama: 'Setrika', harga: 5000, estimasi: '1-2 hari' },
  { id: 4, nama: 'Express', harga: 15000, estimasi: '6-8 jam' }
];
const page = document.body.dataset.page;

if (page !== 'login' && WAJIB_LOGIN && localStorage.getItem('lk_role') !== 'pelanggan') location.href = 'login.html';
document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', () => {
  localStorage.removeItem('lk_role');
  localStorage.removeItem('lk_user');
  location.href = 'login.html';
}));

// ===== Login & Daftar =====
if (page === 'login') {
  let role = 'pelanggan', daftar = false;
  const mode = () => daftar && role === 'pelanggan';
  const tampil = () => {
    document.querySelectorAll('[data-role]').forEach(b => b.classList.toggle('aktif', b.dataset.role === role));
    $('#nama-wrap').hidden = !mode();
    $('#ganti-wrap').hidden = role === 'admin';
    $('#judul').textContent = mode() ? 'Buat Akun Baru' : 'Selamat Datang Kembali';
    $('#kirim').textContent = mode() ? 'Daftar' : 'Masuk';
    $('#ganti').textContent = daftar ? 'Masuk' : 'Daftar sekarang';
    $('#info-ganti').textContent = daftar ? 'Sudah punya akun?' : 'Belum punya akun?';
    $('#pesan').textContent = '';
  };
  document.querySelectorAll('[data-role]').forEach(b => b.addEventListener('click', () => { role = b.dataset.role; tampil(); }));
  $('#ganti').addEventListener('click', () => { daftar = !daftar; tampil(); });
  const masuk = u => {
    localStorage.setItem('lk_role', 'pelanggan');
    save('lk_user', { nama: u.nama, email: u.email });
    location.href = 'beranda.html';
  };
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#email').value.trim().toLowerCase(), sandi = $('#sandi').value;
    if (role === 'admin') {
      // Akun admin contoh. Nanti dipindah ke tabel users di database.
      if (email === 'admin@laundryku.com' && sandi === 'admin123') {
        localStorage.setItem('lk_admin', '1'); // sesi admin terpisah dari sesi pelanggan
        location.href = 'admin/admin-pesanan.html';
      } else $('#pesan').textContent = 'Email atau kata sandi admin salah.';
      return;
    }
    const users = load('lk_users', []);
    if (daftar) {
      if (sandi.length < 6) { $('#pesan').textContent = 'Kata sandi minimal 6 karakter.'; return; }
      if (users.some(u => u.email === email)) { $('#pesan').textContent = 'Email sudah terdaftar. Silakan masuk.'; return; }
      const baru = { nama: $('#nama').value.trim(), email, sandi };
      users.push(baru);
      save('lk_users', users);
      masuk(baru);
    } else {
      const u = users.find(x => x.email === email && x.sandi === sandi);
      if (u) masuk(u); else $('#pesan').textContent = 'Email atau kata sandi salah.';
    }
  });
  tampil();
}

// ===== Beranda: daftar layanan =====
// Label dan keunggulan tiap paket (dicocokkan lewat nama layanan).
const DETAIL = {
  'Cuci Kering': { label: 'Paling Hemat', fitur: ['Deterjen anti-bakteri', 'Pengering suhu terukur', 'Lipat rapi higienis'] },
  'Cuci + Setrika': { label: 'Rekomendasi Utama', populer: true, fitur: ['Pencucian higienis', 'Setrika siap presisi anti-kusut', 'Pewangi premium pilihan'] },
  'Setrika': { label: 'Khusus Pakaian Bersih', fitur: ['Setrika siap profesional', 'Pelicin pakaian wangi', 'Gantungan / packing rapi'] },
  'Express': { label: 'Selesai 6-8 Jam', fitur: ['Prioritas mesin utama', 'Cuci, kering & setrika kilat', 'Siap pakai di hari yang sama'] }
};
if (page === 'beranda') {
  let berat = 3;
  const ikon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>';
  const gambar = () => {
    $('#berat').textContent = berat;
    $('#daftar').innerHTML = load('lk_layanan', SEED_LAYANAN).map(l => {
      const d = DETAIL[l.nama] || { label: 'Layanan', fitur: [] };
      return `<article class="paket ${d.populer ? 'populer' : ''}">
        ${d.populer ? '<span class="pita">Paling Populer</span>' : ''}
        <div class="paket-atas"><span class="label">${esc(d.label)}</span><span class="ikon">${ikon}</span></div>
        <h3>${esc(l.nama)}</h3>
        <p class="harga">${rp(l.harga)}<small> /kg</small></p>
        <p class="hitung">Total kalkulasi: ${rp(l.harga * berat)}</p>
        <ul class="fitur">${d.fitur.map(f => `<li>${esc(f)}</li>`).join('')}<li>Estimasi selesai ${esc(l.estimasi)}</li></ul>
        <a class="btn ${d.populer ? '' : 'garis'} penuh" href="pemesanan.html?layanan=${l.id}&berat=${berat}">Pesan Sekarang</a>
      </article>`;
    }).join('');
  };
  $('#kurang').addEventListener('click', () => { berat = Math.max(1, berat - 1); gambar(); });
  $('#tambah').addEventListener('click', () => { berat++; gambar(); });
  gambar();
}

// ===== Pemesanan =====
if (page === 'pesan') {
  const layanan = load('lk_layanan', SEED_LAYANAN), q = new URLSearchParams(location.search), u = user();
  const TAG = { 'Cuci + Setrika': 'Terlaris', 'Express': 'Cepat' };
  let pilih = +q.get('layanan') || layanan[0].id, berat = Math.max(1, +q.get('berat') || 3);
  $('#nama').value = u.nama || '';
  $('#pilihan').innerHTML = layanan.map(l => `<label class="opsi pilih"><input type="radio" name="layanan" value="${l.id}" ${l.id === pilih ? 'checked' : ''}>
    <span><em>${esc(l.nama)}</em><b>${rp(l.harga)}<small> /kg</small></b></span>${TAG[l.nama] ? `<i class="tag">${TAG[l.nama]}</i>` : ''}</label>`).join('');
  const antar = () => 'Jemput & Antar'; // semua pesanan dijemput kurir
  const hitung = () => {
    const l = layanan.find(x => x.id === pilih) || layanan[0];
    $('#berat').textContent = berat;
    $('#r-layanan').textContent = l.nama;
    $('#r-harga').textContent = rp(l.harga) + ' / kg';
    $('#r-berat').textContent = berat + ' kg';
    $('#subtotal').textContent = rp(l.harga * berat);
    $('#r-antar').textContent = 'Gratis (Promo 0-5 km)';
    $('#total').textContent = rp(l.harga * berat);
    return l;
  };
  $('#pilihan').addEventListener('change', e => { pilih = +e.target.value; hitung(); });
  $('#kurang').addEventListener('click', () => { berat = Math.max(1, berat - 1); hitung(); });
  $('#tambah').addEventListener('click', () => { berat++; hitung(); });
  const dlg = $('#konfirmasi');
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const l = hitung();
    $('#k-layanan').textContent = l.nama;
    $('#k-berat').textContent = berat + ' kg';
    $('#k-alamat').textContent = $('#alamat').value.trim();
    $('#k-total').textContent = rp(l.harga * berat);
    dlg.showModal();
  });
  $('#batal').addEventListener('click', () => dlg.close());
  $('#ya').addEventListener('click', () => {
    const l = hitung(), data = load('lk_pesanan', []);
    const no = 'LK-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-4);
    data.push({
      no, email: u.email || '', nama: $('#nama').value.trim(), wa: $('#wa').value.trim(),
      layanan: l.nama, harga: l.harga, berat, total: l.harga * berat, estimasi: l.estimasi, antar: antar(),
      alamat: $('#alamat').value.trim(), catatan: $('#catatan').value.trim(), kurir: '',
      beratAktual: null, totalAkhir: null, lunas: false,
      status: STATUS[0], waktu: new Date().toLocaleString('id-ID')
    });
    save('lk_pesanan', data);
    location.href = 'status.html?no=' + no + '&baru=1';
  });
  hitung();
}

// ===== Status, pembayaran & riwayat =====
if (page === 'status') {
  const u = user(), params = new URLSearchParams(location.search), semua = () => load('lk_pesanan', []);
  const NOTE = ['Pesanan masuk', 'Tahap pengerjaan', 'Pengecekan kualitas', 'Siap diantar', 'Cucian diterima'];
  const tagihan = p => p.totalAkhir != null ? p.totalAkhir : p.total;
  let aktif = '', baruAktif = false;
  const tampil = (no, baru) => {
    aktif = no; baruAktif = baru;
    const p = semua().find(x => x.no === no.trim().toUpperCase());
    if (!p) { $('#hasil').innerHTML = '<p class="kosong">Pesanan tidak ditemukan. Periksa kembali nomor pesanannya.</p>'; return; }
    const i = STATUS.indexOf(p.status), lunas = !!p.lunas, ditimbang = p.beratAktual != null;
    const bayar = lunas ? 'Lunas' : ditimbang ? 'Menunggu pembayaran' : 'Menunggu penimbangan';
    $('#hasil').innerHTML = `${baru ? `<p class="sukses">Pesanan berhasil dibuat. Simpan nomor pesananmu <b>#${esc(p.no)}</b>. Kurir kami akan menjemput cucian ke alamatmu.</p>` : ''}
    <div class="kartu">
      <div class="kepala">
        <div><b style="font-size:18px">#${esc(p.no)}</b> <span class="lencana">${esc(p.status)}</span><br><span class="sub">Waktu masuk: ${esc(p.waktu || '-')}</span></div>
        <div><span class="lencana">${esc(p.antar)}</span> <span class="lencana ${lunas ? 'hijau' : ''}">${bayar}</span></div>
      </div>
      <div class="baris"><b>Tahapan Pengerjaan Pakaian</b><b style="color:var(--biru)">Progres: ${Math.round(i / (STATUS.length - 1) * 100)}%</b></div>
      <ol class="tahap">${STATUS.map((s, k) => `<li class="${k < i ? 'selesai' : k === i ? 'sekarang' : ''}">${s}<small>${NOTE[k]}</small></li>`).join('')}</ol>
      <div class="tiga">
        <div class="kolom"><h4>Rincian Layanan</h4>
          <div class="baris"><span>Jenis layanan</span><b>${esc(p.layanan)}</b></div>
          <div class="baris"><span>${ditimbang ? 'Berat aktual' : 'Estimasi berat'}</span><b>${ditimbang ? p.beratAktual : p.berat} kg</b></div>
          <div class="baris"><span>${ditimbang ? 'Total tagihan' : 'Estimasi total'}</span><b class="total">${rp(tagihan(p))}</b></div></div>
        <div class="kolom"><h4>Pengantaran</h4>
          <div class="baris"><span>Alamat</span><b>${esc(p.alamat)}</b></div>
          <div class="baris"><span>Catatan</span><b>${esc(p.catatan || '-')}</b></div>
          <div class="baris"><span>Kurir</span><b>${p.kurir ? esc(p.kurir) : 'Belum ditugaskan'}</b></div></div>
        <div class="kolom"><h4>Estimasi Waktu</h4>
          <div class="baris"><span>Estimasi selesai</span><b>${esc(p.estimasi || '-')}</b></div>
          <p class="sub" style="margin:8px 0 0">Jaminan kebersihan 100%. Pewangi tahan hingga 7 hari dan garansi cuci ulang jika belum bersih maksimal.</p></div>
      </div>
      ${!lunas && !ditimbang ? '<p class="catatan-bayar">Tagihan akhir muncul setelah cucian ditimbang. Pembayaran hanya lewat QRIS.</p>' : ''}
      <div class="aksi"><a class="link" href="https://wa.me/6281234567890" target="_blank" rel="noopener">Bantuan WhatsApp / Kurir</a>
        ${!lunas && ditimbang ? '<button class="btn" id="bayar" type="button">Bayar dengan QRIS</button>' : ''}
        <button class="btn garis" id="nota" type="button">Lihat Nota Digital</button></div></div>`;
    $('#nota').addEventListener('click', () => window.print());
    const tombol = $('#bayar');
    if (tombol) tombol.addEventListener('click', () => {
      $('#q-no').textContent = '#' + p.no;
      $('#q-nominal').textContent = rp(tagihan(p));
      $('#qris').showModal();
    });
  };
  $('#tutup').addEventListener('click', () => $('#qris').close());
  const gambarRiwayat = () => {
  const riwayat = semua().filter(p => p.email === u.email).reverse();
  $('#jumlah').textContent = 'Menampilkan ' + riwayat.length + ' pesanan terbaru';
  $('#riwayat').innerHTML = riwayat.length ? riwayat.map(p => `<tr>
    <td><button class="link" data-no="${esc(p.no)}">#${esc(p.no)}</button><br><span class="sub">${esc(p.waktu || '')}</span></td><td>${esc(p.layanan)}</td>
    <td>${p.beratAktual != null ? p.beratAktual : p.berat} kg</td><td><b style="color:var(--biru)">${rp(tagihan(p))}</b></td><td><span class="lencana ${p.status === 'Selesai' ? 'hijau' : ''}">${esc(p.status)}</span></td></tr>`).join('')
    : '<tr><td colspan="5" class="kosong">Belum ada pesanan. Buat pesanan pertamamu lewat menu Pesan.</td></tr>';
  return riwayat;
  };
  $('#riwayat').addEventListener('click', e => { if (e.target.dataset.no) { $('#no').value = e.target.dataset.no; tampil(e.target.dataset.no, false); } });
  $('#cari').addEventListener('submit', e => { e.preventDefault(); tampil($('#no').value, false); });
  const riwayat = gambarRiwayat();
  const awal = params.get('no') || (riwayat[0] && riwayat[0].no) || '';
  if (awal) { $('#no').value = awal; tampil(awal, params.get('baru') === '1'); }
  // Perbarui otomatis kalau admin mengubah pesanan di tab lain (browser yang sama).
  addEventListener('storage', e => {
    if (e.key !== 'lk_pesanan' && e.key !== null) return;
    gambarRiwayat();
    if (aktif) tampil(aktif, baruAktif);
  });
}

// ===== Footer bersama (untuk halaman yang belum punya footer) =====
if (page !== 'login' && !document.querySelector('.foot')) {
  document.body.insertAdjacentHTML('beforeend', `<footer class="foot"><div class="foot-isi">
    <div><b style="color:var(--biru)">LaundryKu</b><p>Solusi laundry bersih, wangi, dan praktis tanpa ribet untuk keluarga &amp; profesional Indonesia.</p></div>
    <div><b>Jam Operasional</b><p>Setiap Hari<br>07.00 - 21.00 WIB</p></div>
    <div><b>Kontak &amp; Alamat</b><p>Jl. Melati No. 45, Jakarta Selatan<br>WhatsApp: 0812-3456-7890</p></div></div>
    <p class="hak">&copy; 2025 LaundryKu. Hak cipta dilindungi undang-undang.</p></footer>`);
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