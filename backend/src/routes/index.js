import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler as h } from '../utils/errors.js';
import * as auth from '../controllers/auth.controller.js';
import * as members from '../controllers/members.controller.js';
import * as events from '../controllers/events.controller.js';
import * as attendance from '../controllers/attendance.controller.js';
import * as announcements from '../controllers/announcements.controller.js';
import * as threads from '../controllers/threads.controller.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Terlalu banyak percobaan masuk, coba lagi beberapa menit lagi' },
});

/* ---------- Auth ---------- */
router.post('/auth/login', loginLimiter, h(auth.login));
router.get('/auth/me', authenticate, h(auth.me));

router.use(authenticate);

/* ---------- Members ---------- */
router.get('/members', h(members.list));
router.post('/members', authorize('member:create'), h(members.create));
router.put('/members/:id', authorize('member:edit'), h(members.update));
router.delete('/members/:id', authorize('member:delete'), h(members.remove));

/* ---------- Events ---------- */
router.get('/events', h(events.list));
router.post('/events', authorize('event:create'), h(events.create));
router.put('/events/:id', authorize('event:create'), h(events.update));
router.delete('/events/:id', authorize('event:delete'), h(events.remove));
router.post('/events/:id/rsvp', authorize('event:rsvp'), h(events.toggleRsvp));

/* ---------- Attendance ---------- */
router.get('/attendance', h(attendance.list));
router.put('/attendance', authorize('attendance:manage'), h(attendance.setStatus));
router.post('/attendance/mark-all-present', authorize('attendance:manage'), h(attendance.markAllPresent));

/* ---------- Announcements ---------- */
router.get('/announcements', h(announcements.list));
router.post('/announcements', authorize('announcement:create'), h(announcements.create));
router.patch('/announcements/:id/pin', authorize('announcement:manage'), h(announcements.togglePin));
router.delete('/announcements/:id', authorize('announcement:manage'), h(announcements.remove));

/* ---------- Forum ---------- */
router.get('/threads', h(threads.list));
router.post('/threads', authorize('thread:create'), h(threads.create));
router.delete('/threads/:id', h(threads.remove)); // moderator atau penulis (dicek di controller)
router.post('/threads/:id/replies', authorize('thread:create'), h(threads.addReply));
router.post('/threads/:id/like', authorize('thread:create'), h(threads.toggleLike));
router.patch('/threads/:id/flag', authorize('thread:moderate'), h(threads.toggleFlag));

export default router;
