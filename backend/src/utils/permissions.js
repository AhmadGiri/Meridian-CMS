const ALL = ['admin', 'moderator', 'member'];
const STAFF = ['admin', 'moderator'];

export const PERMISSIONS = {
  'dashboard:analytics': STAFF,
  'member:create': ['admin'],
  'member:edit': STAFF,
  'member:delete': ['admin'],
  'event:rsvp': ALL,
  'event:create': STAFF,
  'event:delete': ['admin'],
  'attendance:manage': STAFF,
  'announcement:create': STAFF,
  'announcement:manage': STAFF,
  'thread:create': ALL,
  'thread:moderate': STAFF,
  'role:view': ['admin'],
  'role:manage': ['admin'],
};

export const can = (role, action) => Boolean(role && PERMISSIONS[action]?.includes(role));
