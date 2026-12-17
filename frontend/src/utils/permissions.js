export const ROLES = {
  admin: {
    label: 'Admin',
    tone: 'brand',
    description: 'Mengelola seluruh komunitas, termasuk anggota dan peran.',
  },
  moderator: {
    label: 'Moderator',
    tone: 'warning',
    description: 'Mengatur event, absensi, pengumuman, dan menjaga forum tetap sehat.',
  },
  member: {
    label: 'Member',
    tone: 'neutral',
    description: 'Mengikuti event, membaca pengumuman, dan berdiskusi di forum.',
  },
};

export const ROLE_KEYS = Object.keys(ROLES);

const ALL = ['admin', 'moderator', 'member'];
const STAFF = ['admin', 'moderator'];

export const PERMISSIONS = {
  'dashboard:analytics': { label: 'Melihat grafik analitik', roles: STAFF },
  'member:create': { label: 'Menambah anggota', roles: ['admin'] },
  'member:edit': { label: 'Mengubah data anggota', roles: STAFF },
  'member:delete': { label: 'Menghapus anggota', roles: ['admin'] },
  'event:rsvp': { label: 'RSVP event', roles: ALL },
  'event:create': { label: 'Membuat dan mengubah event', roles: STAFF },
  'event:delete': { label: 'Menghapus event', roles: ['admin'] },
  'attendance:manage': { label: 'Mencatat absensi', roles: STAFF },
  'announcement:create': { label: 'Membuat pengumuman', roles: STAFF },
  'announcement:manage': { label: 'Menyematkan dan menghapus pengumuman', roles: STAFF },
  'thread:create': { label: 'Membuat thread dan membalas', roles: ALL },
  'thread:moderate': { label: 'Menyematkan, mengunci, dan menghapus thread', roles: STAFF },
  'role:view': { label: 'Membuka halaman peran dan akses', roles: ['admin'] },
  'role:manage': { label: 'Mengubah peran anggota', roles: ['admin'] },
};

export const can = (role, action) => Boolean(role && PERMISSIONS[action]?.roles.includes(role));
