import { badRequest } from './errors.js';

export const str = (value, label, { min = 1, max = 255, optional = false } = {}) => {
  if (value === undefined || value === null || value === '') {
    if (optional) return '';
    throw badRequest(`${label} wajib diisi`);
  }
  if (typeof value !== 'string') throw badRequest(`${label} tidak valid`);
  const v = value.trim();
  if (v.length < min) throw badRequest(`${label} wajib diisi`);
  if (v.length > max) throw badRequest(`${label} maksimal ${max} karakter`);
  return v;
};

export const email = (value) => {
  const v = str(value, 'Email', { max: 150 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw badRequest('Format email belum benar');
  return v;
};

export const password = (value, label = 'Kata sandi') => {
  if (typeof value !== 'string' || value.length < 6) throw badRequest(`${label} minimal 6 karakter`);
  if (value.length > 72) throw badRequest(`${label} maksimal 72 karakter`);
  return value;
};

export const oneOf = (value, allowed, label) => {
  if (!allowed.includes(value)) throw badRequest(`${label} tidak valid`);
  return value;
};

export const date = (value, label = 'Tanggal') => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)))
    throw badRequest(`${label} tidak valid`);
  return value;
};

export const time = (value, label = 'Jam') => {
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw badRequest(`${label} tidak valid`);
  return value;
};

export const posInt = (value, label) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw badRequest(`${label} harus bilangan bulat minimal 1`);
  return n;
};

export const idParam = (value, label = 'ID') => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw badRequest(`${label} tidak valid`);
  return n;
};
