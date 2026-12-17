import { pool } from '../config/db.js';
import { badRequest } from '../utils/errors.js';
import * as V from '../utils/validate.js';
import * as S from '../utils/serializers.js';

export async function list(_req, res) {
  const [rows] = await pool.query('SELECT event_id, member_id, status FROM attendance');
  res.json(rows.map(S.attendance));
}

// Body: { eventId, memberId, status: 'present' | 'absent' | null }
export async function setStatus(req, res) {
  const eventId = V.idParam(req.body.eventId, 'Event');
  const memberId = V.idParam(req.body.memberId, 'Anggota');
  const { status } = req.body;

  if (status === null) {
    await pool.query('DELETE FROM attendance WHERE event_id = ? AND member_id = ?', [eventId, memberId]);
  } else {
    V.oneOf(status, ['present', 'absent'], 'Status');
    await pool.query(
      'INSERT INTO attendance (event_id, member_id, status) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE status = VALUES(status)',
      [eventId, memberId, status],
    );
  }
  res.json({ eventId: String(eventId), memberId: String(memberId), status });
}

// Body: { eventId, memberIds: [...] } -> semua ditandai hadir
export async function markAllPresent(req, res) {
  const eventId = V.idParam(req.body.eventId, 'Event');
  const { memberIds } = req.body;
  if (!Array.isArray(memberIds) || !memberIds.length) throw badRequest('Daftar anggota kosong');

  const values = memberIds.map((m) => [eventId, V.idParam(m, 'Anggota'), 'present']);
  await pool.query(
    'INSERT INTO attendance (event_id, member_id, status) VALUES ? ON DUPLICATE KEY UPDATE status = VALUES(status)',
    [values],
  );
  res.json(values.map(([e, m, status]) => ({ eventId: String(e), memberId: String(m), status })));
}
