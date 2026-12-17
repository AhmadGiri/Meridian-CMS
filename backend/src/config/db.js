import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'meridian_cms',
  waitForConnections: true,
  connectionLimit: 10,
  timezone: 'Z',
  typeCast(field, next) {
    if (field.type === 'DATE') return field.string();
    return next();
  },
});

pool.pool.on('connection', (conn) => conn.query("SET time_zone = '+00:00'"));
