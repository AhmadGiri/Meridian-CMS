export const cx = (...classes) => classes.filter(Boolean).join(' ');

export const uid = (prefix = 'id') =>
  `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;

const pad = (n) => String(n).padStart(2, '0');

export const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayStr = () => toDateStr(new Date());

export const addDays = (n, base = new Date()) => {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
};
export const daysFromNow = (n) => toDateStr(addDays(n));

export const monthsAgo = (n) => {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return toDateStr(d);
};

export const isoDaysAgo = (n, hour = 9, minute = 0) => {
  const d = addDays(-n);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

// "YYYY-MM-DD" harus dibaca sebagai tanggal lokal, bukan UTC
export const parseDate = (value) => {
  if (value instanceof Date) return value;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
};

export const formatDate = (value, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  parseDate(value).toLocaleDateString('id-ID', options);

export const formatDateTime = (value) =>
  parseDate(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const timeAgo = (iso) => {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'baru saja';
  if (min < 60) return `${min} menit lalu`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} jam lalu`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day} hari lalu`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo} bulan lalu`;
  return `${Math.floor(mo / 12)} tahun lalu`;
};

export const getEventStatus = (event) => {
  const today = todayStr();
  if (event.date < today) return 'done';
  if (event.date === today) return 'ongoing';
  return 'upcoming';
};

export const EVENT_STATUS = {
  upcoming: { label: 'Akan datang', tone: 'info' },
  ongoing: { label: 'Berlangsung', tone: 'success' },
  done: { label: 'Selesai', tone: 'neutral' },
};

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Arahkan fokus ke isian pertama yang bermasalah setelah React merender pesan error
export const focusFirstError = (form) => {
  requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus());
};
