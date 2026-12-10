export default function UserFooter({ variant = 'default' }) {
  const isBeranda = variant === 'beranda';
  return (
    <footer className="foot">
      <div className="foot-isi">
        <div>
          <b style={{ color: 'var(--biru)' }}>LaundryKu</b>
          <p>
            Solusi laundry bersih, wangi, dan praktis tanpa ribet untuk keluarga &amp; profesional
            Indonesia.
          </p>
        </div>
        <div>
          <b>Jam Operasional</b>
          <p>
            Setiap Hari
            <br />
            07.00 - 21.00 WIB
          </p>
        </div>
        <div>
          <b>Kontak &amp; Alamat</b>
          {isBeranda ? (
            <p>
              Jl. Jemur Gayungan I No.110, Gayungan, Kec. Gayungan, Surabaya, Jawa Timur 60235{' '}
              <br />
              WhatsApp: 0813-1179-5482
            </p>
          ) : (
            <p>
              Jl. Melati No. 45, Jakarta Selatan
              <br />
              WhatsApp: 0812-3456-7890
            </p>
          )}
        </div>
      </div>
      <p className="hak">&copy; 2025 LaundryKu. Hak cipta dilindungi undang-undang.</p>
    </footer>
  );
}
