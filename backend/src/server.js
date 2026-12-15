import 'dotenv/config';
import { createApp } from './app.js';
import { initDb } from './data/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  try {
    await initDb();
    const dbName = process.env.DB_NAME || 'patlaundry';
    const dbHost = process.env.DB_HOST || '127.0.0.1';
    const dbPort = process.env.DB_PORT || 3306;
    console.log(`✓ Connected to database: ${dbHost}:${dbPort}/${dbName}`);
  } catch (err) {
    console.error('✗ Database connection failed:', err.message);
    console.error('Please check your database credentials and configuration.');
    process.exit(1);
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`✓ PatLaundry backend running at http://localhost:${PORT}`);
    console.log(`✓ API available at http://localhost:${PORT}/api`);
  });
}

start();
