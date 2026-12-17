import { pool } from '../config/db.js';
import { badRequest, conflict, notFound } from '../utils/errors.js';
import * as V from '../utils/validate.js';
import * as S from '../utils/serializers.js';

const loadEvents = async (where = '', params = []) => {
  const [events] = await pool.query(`SELECT * FROM events ${where} ORDER BY date, time`, params);
  if (!events.length) return [];
  const [rsvps] = await pool.query(
    'SELECT event_id, member_id FROM event_rsvps WHERE event_id IN (?) ORDER BY created_at',
    [events.map((e) => e.id)],
  );
  return events.map((e) =>
    S.event(
      e,
      rsvps.filter((r) => r.event_id === e.id).map((r) => r.member_id),
    ),
  );
};

const loadEvent = async (id) => (await loadEvents('WHERE id = ?', [id]))[0];

const parseBody = (b) => ({
  title: V.str(b.title, 'Judul event', { max: 200 }),
  description: V.str(b.description, 'Deskripsi', { optional: true, max: 5000 }),
  date: V.date(b.date),
  time: V.time(b.time),
  location: V.str(b.location, 'Lokasi', { max: 200 }),
  capacity: V.posInt(b.capacity, 'Kapasitas'),
});

export async function list(_req, res) {
  res.json(await loadEvents());
}

export async function create(req, res) {
  const d = parseBody(req.body);
  const [result] = await pool.query(
    'INSERT INTO events (title, description, date, time, location, capacity) VALUES (?, ?, ?, ?, ?, ?)',
    [d.title, d.description, d.date, d.time, d.location, d.capacity],
  );
  res.status(201).json(await loadEvent(result.insertId));
}

export async function update(req, res) {
  const id = V.idParam(req.params.id);
  const current = await loadEvent(id);
  if (!current) throw notFound('Event tidak ditemukan');

  const d = parseBody(req.body);
  if (d.capacity < current.rsvps.length) throw badRequest(`Sudah ada ${current.rsvps.length} RSVP`);

  await pool.query(
    'UPDATE events SET title = ?, description = ?, date = ?, time = ?, location = ?, capacity = ? WHERE id = ?',
    [d.title, d.description, d.date, d.time, d.location, d.capacity, id],
  );
  res.json(await loadEvent(id));
}

export async function remove(req, res) {
  const [result] = await pool.query('DELETE FROM events WHERE id = ?', [V.idParam(req.params.id)]);
  if (!result.affectedRows) throw notFound('Event tidak ditemukan');
  res.status(204).end();
}

// RSVP selalu atas nama pengguna yang sedang masuk
export async function toggleRsvp(req, res) {
  const id = V.idParam(req.params.id);
  const event = await loadEvent(id);
  if (!event) throw notFound('Event tidak ditemukan');

  const userId = String(req.user.id);
  if (event.rsvps.includes(userId)) {
    await pool.query('DELETE FROM event_rsvps WHERE event_id = ? AND member_id = ?', [id, req.user.id]);
  } else {
    if (event.rsvps.length >= event.capacity) throw conflict('Kuota event sudah penuh');
    await pool.query('INSERT IGNORE INTO event_rsvps (event_id, member_id) VALUES (?, ?)', [id, req.user.id]);
  }
  res.json(await loadEvent(id));
}
