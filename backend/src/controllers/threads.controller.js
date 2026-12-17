import { pool } from '../config/db.js';
import { forbidden, notFound } from '../utils/errors.js';
import { can } from '../utils/permissions.js';
import * as V from '../utils/validate.js';
import * as S from '../utils/serializers.js';

const CATEGORIES = ['Umum', 'Tanya jawab', 'Showcase', 'Santai'];

const loadThreads = async (where = '', params = []) => {
  const [threads] = await pool.query(`SELECT * FROM threads ${where} ORDER BY pinned DESC, created_at DESC`, params);
  if (!threads.length) return [];
  const ids = threads.map((t) => t.id);
  const [likes] = await pool.query('SELECT thread_id, member_id FROM thread_likes WHERE thread_id IN (?)', [ids]);
  const [replies] = await pool.query('SELECT * FROM thread_replies WHERE thread_id IN (?) ORDER BY created_at, id', [ids]);
  return threads.map((t) =>
    S.thread(
      t,
      likes.filter((l) => l.thread_id === t.id).map((l) => l.member_id),
      replies.filter((r) => r.thread_id === t.id),
    ),
  );
};

const loadThread = async (id) => (await loadThreads('WHERE id = ?', [id]))[0];

const getRow = async (id) => {
  const [rows] = await pool.query('SELECT * FROM threads WHERE id = ?', [id]);
  if (!rows[0]) throw notFound('Thread tidak ditemukan');
  return rows[0];
};

export async function list(_req, res) {
  res.json(await loadThreads());
}

export async function create(req, res) {
  const title = V.str(req.body.title, 'Judul', { max: 200 });
  const body = V.str(req.body.body, 'Isi thread', { max: 10000 });
  const category = V.oneOf(req.body.category ?? 'Umum', CATEGORIES, 'Kategori');

  const [result] = await pool.query('INSERT INTO threads (title, body, category, author_id) VALUES (?, ?, ?, ?)', [
    title,
    body,
    category,
    req.user.id,
  ]);
  res.status(201).json(await loadThread(result.insertId));
}

// Moderator/admin, atau penulis thread sendiri
export async function remove(req, res) {
  const id = V.idParam(req.params.id);
  const thread = await getRow(id);
  if (!can(req.user.role, 'thread:moderate') && thread.author_id !== req.user.id) throw forbidden();
  await pool.query('DELETE FROM threads WHERE id = ?', [id]);
  res.status(204).end();
}

export async function addReply(req, res) {
  const id = V.idParam(req.params.id);
  const thread = await getRow(id);
  if (thread.locked) throw forbidden('Thread ini sudah dikunci');
  const body = V.str(req.body.body, 'Balasan', { max: 5000 });

  await pool.query('INSERT INTO thread_replies (thread_id, author_id, body) VALUES (?, ?, ?)', [id, req.user.id, body]);
  res.status(201).json(await loadThread(id));
}

export async function toggleLike(req, res) {
  const id = V.idParam(req.params.id);
  await getRow(id);
  const [del] = await pool.query('DELETE FROM thread_likes WHERE thread_id = ? AND member_id = ?', [id, req.user.id]);
  if (!del.affectedRows) await pool.query('INSERT INTO thread_likes (thread_id, member_id) VALUES (?, ?)', [id, req.user.id]);
  res.json(await loadThread(id));
}

export async function toggleFlag(req, res) {
  const id = V.idParam(req.params.id);
  const flag = V.oneOf(req.body.flag, ['pinned', 'locked'], 'Flag');
  await getRow(id);
  await pool.query(`UPDATE threads SET ${flag} = NOT ${flag} WHERE id = ?`, [id]);
  res.json(await loadThread(id));
}
