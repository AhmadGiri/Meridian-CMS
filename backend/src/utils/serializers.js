const id = (v) => (v === null || v === undefined ? null : String(v));
const iso = (v) => (v instanceof Date ? v.toISOString() : v);

export const member = (r) => ({
  id: id(r.id),
  name: r.name,
  email: r.email,
  role: r.role,
  status: r.status,
  joinedAt: r.joined_at,
}); 

export const event = (r, rsvps = []) => ({
  id: id(r.id),
  title: r.title,
  description: r.description ?? '',
  date: r.date,
  time: r.time,
  location: r.location,
  capacity: r.capacity,
  rsvps: rsvps.map(id),
  });

export const attendance = (r) => ({ eventId: id(r.event_id), memberId: id(r.member_id), status: r.status });

export const announcement = (r) => ({
  id: id(r.id),
  title: r.title,
  body: r.body,
  category: r.category,
  pinned: Boolean(r.pinned),
  authorId: id(r.author_id),
  createdAt: iso(r.created_at),
});

export const thread = (r, likes = [], replies = []) => ({
  id: id(r.id),
  title: r.title,
  body: r.body,
  category: r.category,
  authorId: id(r.author_id),
  pinned: Boolean(r.pinned),
  locked: Boolean(r.locked),
  createdAt: iso(r.created_at),
  likes: likes.map(id),
  replies: replies.map((x) => ({
    id: id(x.id),
    authorId: id(x.author_id),
    body: x.body,
    createdAt: iso(x.created_at),
  })),
});
