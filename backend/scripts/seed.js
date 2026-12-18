// Mengisi database dengan data demo (SEMUA DATA LAMA AKAN DIHAPUS).
// Tanggal dihitung relatif terhadap hari ini supaya event selalu terlihat "hidup".
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcrypt';
import { pool } from '../src/config/db.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(dir, '../database/seed-data.json'), 'utf8'));
const password = process.env.SEED_PASSWORD || 'pass123';

const pad = (n) => String(n).padStart(2, '0');
const dateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysFromToday = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dateStr(d);
};
const minutesAgo = (m) => new Date(Date.now() - m * 60000);

const conn = await pool.getConnection();
try {
  await conn.beginTransaction();
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of ['thread_replies', 'thread_likes', 'threads', 'announcements', 'attendance', 'event_rsvps', 'events', 'members'])
    await conn.query(`TRUNCATE TABLE ${t}`);
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');

  const hash = await bcrypt.hash(password, 10);

  for (const m of data.members)
    await conn.query(
      'INSERT INTO members (id, name, email, password_hash, role, status, joined_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [m.id, m.name, m.email, hash, m.role, m.status, daysFromToday(-m.joinedDaysAgo)],
    );

  for (const e of data.events) {
    await conn.query(
      'INSERT INTO events (id, title, description, date, time, location, capacity) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [e.id, e.title, e.description, daysFromToday(e.dayOffset), e.time, e.location, e.capacity],
    );
    for (const memberId of e.rsvps)
      await conn.query('INSERT INTO event_rsvps (event_id, member_id) VALUES (?, ?)', [e.id, memberId]);
  }

  for (const a of data.attendance)
    await conn.query('INSERT INTO attendance (event_id, member_id, status) VALUES (?, ?, ?)', [a.eventId, a.memberId, a.status]);

  for (const a of data.announcements)
    await conn.query(
      'INSERT INTO announcements (id, title, body, category, pinned, author_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [a.id, a.title, a.body, a.category, a.pinned, a.authorId, minutesAgo(a.minutesAgo)],
    );

  for (const t of data.threads) {
    await conn.query(
      'INSERT INTO threads (id, title, body, category, author_id, pinned, locked, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [t.id, t.title, t.body, t.category, t.authorId, t.pinned, t.locked, minutesAgo(t.minutesAgo)],
    );
    for (const memberId of t.likes)
      await conn.query('INSERT INTO thread_likes (thread_id, member_id) VALUES (?, ?)', [t.id, memberId]);
    for (const r of t.replies)
      await conn.query(
        'INSERT INTO thread_replies (id, thread_id, author_id, body, created_at) VALUES (?, ?, ?, ?, ?)',
        [r.id, t.id, r.authorId, r.body, minutesAgo(r.minutesAgo)],
      );
  }

  await conn.commit();
  console.log('Data demo berhasil dimasukkan.\n');
  console.log('Akun demo (kata sandi sama untuk semua):');
  console.log(`  Admin      admin@mrd.id   / ${password}`);
  console.log(`  Moderator  giri@mrd.id  / ${password}`);
  console.log(`  Member     dennis@mrd.id  / ${password}`);
} catch (err) {
  await conn.rollback();
  console.error('Seed gagal:', err.message);
  process.exitCode = 1;
} finally {
  conn.release();
  await pool.end();
}
