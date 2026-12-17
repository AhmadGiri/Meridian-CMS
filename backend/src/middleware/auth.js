import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { AppError, asyncHandler, forbidden } from '../utils/errors.js';
import { can } from '../utils/permissions.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Silakan masuk terlebih dahulu');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError(401, 'Sesi berakhir, silakan masuk lagi');
  }

  const [rows] = await pool.query(
    'SELECT id, name, email, role, status, joined_at FROM members WHERE id = ?',
    [payload.sub],
  );
  const user = rows[0];
  if (!user) throw new AppError(401, 'Akun tidak ditemukan');
  if (user.status !== 'active') throw new AppError(403, 'Akun kamu tidak aktif');

  req.user = user;
  next();
});

export const authorize = (action) => (req, _res, next) => {
  if (!can(req.user.role, action)) return next(forbidden());
  next();
};
