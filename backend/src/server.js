import 'dotenv/config';
import app from './app.js';
import { pool } from './config/db.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET belum diisi. Salin .env.example menjadi .env lalu isi nilainya.');
  process.exit(1);
}

const port = Number(process.env.PORT) || 5000;

try {
  await pool.query('SELECT 1');
} catch (err) {
  console.error(`Tidak bisa terhubung ke MySQL (${err.code || err.message}).`);
  console.error('Pastikan MySQL di Laragon sudah Start dan database sudah dibuat (npm run db:init).');
  process.exit(1);
}

app.listen(port, () => console.log(`Meridian API berjalan di http://localhost:${port}`));
