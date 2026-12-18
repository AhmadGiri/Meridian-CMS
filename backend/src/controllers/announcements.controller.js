import { pool } from '../config/db.js';
import { notFound  } from '../utils/errors.js';
import * as V from '../utils/validate.js';
import * as S from '../utils/serializers.js';

const CATEGORIES = ['penting', 'event', 'info'];

const findOne = async (id) => {
    const [rows] = await pool.query('SELECT * FROM announcements WHERE id = ?', [id]);
    return rows[0];
};

export async function list(_req, res) {
    const [rows] = await pool.query('SELECT * FROM announcements ORDER BY pinned DESC, created_at DESC');
    res.json(rows.map(S.announcement));
}

export async function create(req, res) {
  const title = V.str(req.body.title, 'Judul', { max: 200 });
  const body = V.str(req.body.body, 'Isi pengumuman', { max: 5000 });
  const category = V.oneOf(req.body.category ?? 'info', CATEGORIES, 'Kategori');
  const pinned = Boolean(req.body.pinned);

  const [result] = await pool.query(
    'INSERT INTO announcements (title, body, category, pinned, author_id) VALUES (?, ?, ?, ?, ?)',
    [title, body, category, pinned, req.user.id],
  );
  res.status(201).json(S.announcement(await findOne(result.insertId)));
}

export async function togglePin(req, res) {
  const id = V.idParam(req.params.id);
  const [result] = await pool.query('UPDATE announcements SET pinned = NOT pinned WHERE id = ?', [id]);
  if (!result.affectedRows) throw notFound('Pengumuman tidak ditemukan');
  res.json(S.announcement(await findOne(id)));
}

export async function remove(req, res) {
  const [result] = await pool.query('DELETE FROM announcements WHERE id = ?', [V.idParam(req.params.id)]);
  if (!result.affectedRows) throw notFound('Pengumuman tidak ditemukan');
  res.status(204).end();
}
