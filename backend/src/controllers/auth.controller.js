import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { email as vEmail } from '../utils/validate.js';
import * as S from '../utils/serializers.js';

export async function login(req, res) {
  const email = vEmail(req.body.email);
  const password = req.body.password;
  if (typeof password !== 'string' || !password) throw new AppError(400, 'Kata sandi wajib diisi');

  const [rows] = await pool.query('SELECT * FROM members WHERE email = ?', [email]);
  const user = rows[0];
  const valid = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!valid) throw new AppError(401, 'Email atau kata sandi salah');
  if (user.status !== 'active') throw new AppError(403, 'Akun kamu tidak aktif, hubungi admin');

  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  res.json({ token, user: S.member(user) });
}

export async function me(req, res) {
  res.json({ user: S.member(req.user) });
}
