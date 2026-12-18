import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import useTheme from '../hooks/useTheme';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { uid } from '../utils/helpers';
import { ToastViewport } from '../components/ui/Toast.jsx';

const AppContext = createContext(null);

const replaceById = (list, item) => list.map((x) => (x.id === item.id ? item : x));

export function AppProvider({ children }) {
  const { user, refreshUser } = useAuth();

  const [members, setMembers] = useState([]);
  const [events, setEvents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  const [loadError, setLoadError] = useState(null);
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [toasts, setToasts] = useState([]);

  /* ---------- toast ---------- */
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (message, type = 'success') => {
      const id = uid('toast');
      setToasts((t) => [...t, { id, message, type }]);
      setTimeout(() => dismissToast(id), type === 'error' ? 6000 : 3200);
    },
    [dismissToast],
  );

  const refresh = useCallback(async () => {
    const [m, e, a, an, t] = await Promise.all([
      api.get('/members'),
      api.get('/events'),
      api.get('/attendance'),
      api.get('/announcements'),
      api.get('/threads'),
    ]);
    setMembers(m);
    setEvents(e);
    setAttendance(a);
    setAnnouncements(an);
    setThreads(t);
  }, []);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) {
      setMembers([]);
      setEvents([]);
      setAttendance([]);
      setAnnouncements([]);
      setThreads([]);
      setLoading(true);
      setLoadError(null);
      return;
    }
    let cancelled = false;
    setLoadError(null);
    refresh()
      .catch((err) => !cancelled && setLoadError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [userId, refresh]);

  const retryLoad = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      await refresh();
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const run = useCallback(
    async (action, successMessage) => {
      try {
        const result = await action();
        if (successMessage) toast(successMessage);
        return result ?? true;
      } catch (err) {
        toast(err.message, 'error');
        return null;
      }
    },
    [toast],
  );

  const getMember = useCallback((id) => members.find((m) => m.id === id), [members]);

  /* ---------- members ---------- */
  const addMember = async (data) => {
    const created = await run(() => api.post('/members', data), 'Anggota ditambahkan');
    if (created) setMembers((prev) => [...prev, created]);
    return Boolean(created);
  };

  const updateMember = async (id, data, message = 'Perubahan disimpan') => {
    const updated = await run(() => api.put(`/members/${id}`, data), message);
    if (!updated) return false;
    setMembers((prev) => replaceById(prev, updated));
    if (id === user?.id) refreshUser();
    return true;
  };

  const deleteMember = async (id) => {
    const ok = await run(() => api.delete(`/members/${id}`), 'Anggota dihapus');
    if (!ok) return;
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setAttendance((prev) => prev.filter((a) => a.memberId !== id));
    setEvents((prev) => prev.map((e) => ({ ...e, rsvps: e.rsvps.filter((r) => r !== id) })));
  };

  /* ---------- events ---------- */
  const addEvent = async (data) => {
    const created = await run(() => api.post('/events', data), 'Event dibuat');
    if (created) setEvents((prev) => [...prev, created]);
    return Boolean(created);
  };

  const updateEvent = async (id, data) => {
    const updated = await run(() => api.put(`/events/${id}`, data), 'Perubahan disimpan');
    if (updated) setEvents((prev) => replaceById(prev, updated));
    return Boolean(updated);
  };

  const deleteEvent = async (id) => {
    const ok = await run(() => api.delete(`/events/${id}`), 'Event dihapus');
    if (!ok) return;
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setAttendance((prev) => prev.filter((a) => a.eventId !== id));
  };

  const toggleRsvp = async (eventId) => {
    const joined = events.find((e) => e.id === eventId)?.rsvps.includes(user?.id);
    const updated = await run(() => api.post(`/events/${eventId}/rsvp`), joined ? 'RSVP dibatalkan' : 'RSVP tercatat');
    if (updated) setEvents((prev) => replaceById(prev, updated));
  };

  /* ---------- attendance ---------- */
  // status: 'present' | 'absent' | null (hapus catatan). Optimistis, dikembalikan jika gagal.
  const setAttendanceStatus = async (eventId, memberId, status) => {
    setAttendance((prev) => {
      const rest = prev.filter((a) => !(a.eventId === eventId && a.memberId === memberId));
      return status ? [...rest, { eventId, memberId, status }] : rest;
    });
    try {
      await api.put('/attendance', { eventId, memberId, status });
    } catch (err) {
      toast(err.message, 'error');
      api.get('/attendance').then(setAttendance).catch(() => {});
    }
  };

  const markAllPresent = async (eventId, memberIds) => {
    const records = await run(() => api.post('/attendance/mark-all-present', { eventId, memberIds }), 'Semua anggota ditandai hadir');
    if (!records) return;
    setAttendance((prev) => [
      ...prev.filter((a) => a.eventId !== eventId || !memberIds.includes(a.memberId)),
      ...records,
    ]);
  };

  /* ---------- announcements ---------- */
  const addAnnouncement = async (data) => {
    const created = await run(() => api.post('/announcements', data), 'Pengumuman diterbitkan');
    if (created) setAnnouncements((prev) => [created, ...prev]);
    return Boolean(created);
  };

  const deleteAnnouncement = async (id) => {
    const ok = await run(() => api.delete(`/announcements/${id}`), 'Pengumuman dihapus');
    if (ok) setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const toggleAnnouncementPin = async (id) => {
    const wasPinned = announcements.find((a) => a.id === id)?.pinned;
    const updated = await run(() => api.patch(`/announcements/${id}/pin`), wasPinned ? 'Sematan dilepas' : 'Pengumuman disematkan');
    if (updated) setAnnouncements((prev) => replaceById(prev, updated));
  };

  /* ---------- forum ---------- */
  const addThread = async (data) => {
    const created = await run(() => api.post('/threads', data), 'Thread dibuat');
    if (!created) return null;
    setThreads((prev) => [created, ...prev]);
    return created.id;
  };

  const deleteThread = async (id) => {
    const ok = await run(() => api.delete(`/threads/${id}`), 'Thread dihapus');
    if (ok) setThreads((prev) => prev.filter((t) => t.id !== id));
  };

  const addReply = async (threadId, _authorId, body) => {
    const updated = await run(() => api.post(`/threads/${threadId}/replies`, { body }), 'Balasan terkirim');
    if (updated) setThreads((prev) => replaceById(prev, updated));
    return Boolean(updated);
  };

  const toggleLike = async (threadId) => {
    const updated = await run(() => api.post(`/threads/${threadId}/like`));
    if (updated) setThreads((prev) => replaceById(prev, updated));
  };

  // flag: 'pinned' | 'locked'
  const toggleThreadFlag = async (threadId, flag) => {
    const thread = threads.find((t) => t.id === threadId);
    if (!thread) return;
    const messages = {
      pinned: thread.pinned ? 'Sematan dilepas' : 'Thread disematkan',
      locked: thread.locked ? 'Thread dibuka kembali' : 'Thread dikunci',
    };
    const updated = await run(() => api.patch(`/threads/${threadId}/flag`, { flag }), messages[flag]);
    if (updated) setThreads((prev) => replaceById(prev, updated));
  };

  const value = {
    members,
    events,
    attendance,
    announcements,
    threads,
    loading,
    loadError,
    retryLoad,
    theme,
    resolvedTheme,
    setTheme,
    toast,
    refresh,
    getMember,
    addMember,
    updateMember,
    deleteMember,
    addEvent,
    updateEvent,
    deleteEvent,
    toggleRsvp,
    setAttendanceStatus,
    markAllPresent,
    addAnnouncement,
    deleteAnnouncement,
    toggleAnnouncementPin,
    addThread,
    deleteThread,
    addReply,
    toggleLike,
    toggleThreadFlag,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus dipakai di dalam <AppProvider>');
  return ctx;
}
