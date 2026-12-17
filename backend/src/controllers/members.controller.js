import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors.js';
import { can } from '../utils/permissions.js';
import * as V from '../utils/validate.js';
import * as S from '../utils/serializers.js';

const ROLES = ['admin', 'moderator', 'member'];
const STATUSES = ['active', 'inactive'];
const COLUMNS = 'id, name, email, role, status, joined_at';

const findMember = async (id) => {
  const [rows] = await pool.query(`SELECT ${COLUMNS} FROM members WHERE id = ?`, [id]);
  return rows[0];
};

const emailTaken = async (email, exceptId = 0) => {
  const [rows] = await pool.query('SELECT id FROM members WHERE email = ? AND id <> ?', [email, exceptId]);
  return rows.length > 0;
};

const activeAdminCount = async () => {
  const [rows] = await pool.query("SELECT COUNT(*) AS n FROM members WHERE role = 'admin' AND status = 'active'");
  return rows[0].n;
};

export async function list(_req, res) {
  const [rows] = await pool.query(`SELECT ${COLUMNS} FROM members ORDER BY id`);
  res.json(rows.map(S.member));
}

export async function create(req, res) {
  const name = V.str(req.body.name, 'Nama', { max: 100 });
  const email = V.email(req.body.email);
  const password = V.password(req.body.password);
  const role = V.oneOf(req.body.role ?? 'member', ROLES, 'Peran');
  const status = V.oneOf(req.body.status ?? 'active', STATUSES, 'Status');

  if (await emailTaken(email)) throw conflict('Email ini sudah terdaftar');

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    'INSERT INTO members (name, email, password_hash, role, status, joined_at) VALUES (?, ?, ?, ?, ?, CURDATE())',
    [name, email, hash, role, status],
  );
  res.status(201).json(S.member(await findMember(result.insertId)));
}

export async function update(req, res) {
  const id = V.idParam(req.params.id);
  const target = await findMember(id);
  if (!target) throw notFound('Anggota tidak ditemukan');

  // Moderator tidak boleh mengutak-atik akun admin
  if (target.role === 'admin' && req.user.role !== 'admin') throw forbidden();

  const body = req.body;
  const name = body.name !== undefined ? V.str(body.name, 'Nama', { max: 100 }) : target.name;
  const email = body.email !== undefined ? V.email(body.email) : target.email;
  const status = body.status !== undefined ? V.oneOf(body.status, STATUSES, 'Status') : target.status;
  const role = body.role !== undefined ? V.oneOf(body.role, ROLES, 'Peran') : target.role;

  if (role !== target.role && !can(req.user.role, 'role:manage')) throw forbidden('Hanya admin yang bisa mengubah peran');

  let passwordHash = null;
  if (body.password) {
    if (!can(req.user.role, 'member:create')) throw forbidden('Hanya admin yang bisa mengganti kata sandi');
    passwordHash = await bcrypt.hash(V.password(body.password), 10);
  }

  if (email !== target.email && (await emailTaken(email, id))) throw conflict('Email ini sudah terdaftar');

  // Jangan sampai komunitas kehilangan admin terakhirnya
  if (target.role === 'admin' && target.status === 'active' && (role !== 'admin' || status !== 'active')) {
    if ((await activeAdminCount()) <= 1) throw badRequest('Tidak bisa mengubah admin aktif terakhir');
  }

  await pool.query(
    `UPDATE members SET name = ?, email = ?, role = ?, status = ?${passwordHash ? ', password_hash = ?' : ''} WHERE id = ?`,
    passwordHash ? [name, email, role, status, passwordHash, id] : [name, email, role, status, id],
  );
  res.json(S.member(await findMember(id)));
}

export async function remove(req, res) {
  const id = V.idParam(req.params.id);
  if (id === req.user.id) throw badRequest('Kamu tidak bisa menghapus akunmu sendiri');
  const target = await findMember(id);
  if (!target) throw notFound('Anggota tidak ditemukan');
  if (target.role === 'admin' && target.status === 'active' && (await activeAdminCount()) <= 1)
    throw badRequest('Tidak bisa menghapus admin aktif terakhir');

  await pool.query('DELETE FROM members WHERE id = ?', [id]);
  res.status(204).end();
}
