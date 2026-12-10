import 'dotenv/config';
import { createApp } from './app.js';
import { initDb } from './data/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  try {
    await initDb();
    console.log(
      `Connected to MySQL (${process.env.DB_HOST || '127.0.0.1'}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME || 'patlaundry'})`
    );
  } catch (err) {
    console.error('Gagal koneksi ke MySQL XAMPP:', err.message);
    console.error('Pastikan module MySQL di XAMPP Control Panel sudah dijalankan (Start).');
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`PatLaundry backend running at http://localhost:${PORT}`);
  });
}

start();
