// Membuat database + tabel dari database/schema.sql
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const dir = path.dirname(fileURLToPath(import.meta.url));
const sql = fs.readFileSync(path.join(dir, '../database/schema.sql'), 'utf8');

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
});

const name = process.env.DB_NAME || 'meridian_cms';
await conn.query(name === 'meridian_cms' ? sql : sql.replaceAll('meridian_cms', name));
await conn.end();
console.log(`Database "${name}" dan semua tabel siap.`);
