import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ClipboardCheck, Clock, MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingSkeleton from '../components/common/LoadingSkeleton.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import DateTile from '../components/ui/DateTile.jsx';
import Modal from '../components/ui/Modal.jsx';
import Input, { Textarea } from '../components/ui/Input.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { cx, EVENT_STATUS, getEventStatus, todayStr } from '../utils/helpers';

const TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'upcoming', label: 'Akan datang' },
  { key: 'ongoing', label: 'Berlangsung' },
  { key: 'done', label: 'Selesai' },
];

function EventFormModal({ event, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: event?.title ?? '',
    description: event?.description ?? '',
    date: event?.date ?? todayStr(),
    time: event?.time ?? '19:00',
    location: event?.location ?? '',
    capacity: event?.capacity ?? 30,
  });
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Judul event wajib diisi';
    if (!form.date) next.date = 'Tanggal wajib diisi';
    if (!form.time) next.time = 'Jam wajib diisi';
    if (!form.location.trim()) next.location = 'Lokasi wajib diisi';
    const capacity = Number(form.capacity);
    if (!Number.isInteger(capacity) || capacity < 1) next.capacity = 'Kapasitas minimal 1 orang';
    else if (event && capacity < event.rsvps.length) next.capacity = `Sudah ada ${event.rsvps.length} RSVP`;
    setErrors(next);
    if (Object.keys(next).length) return;
    onSubmit({ ...form, title: form.title.trim(), description: form.description.trim(), location: form.location.trim(), capacity });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={event ? 'Ubah event' : 'Buat event'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="event-form">
            {event ? 'Simpan perubahan' : 'Buat event'}
          </Button>
        </>
      }
    >
      <form id="event-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Judul event" value={form.title} onChange={set('title')} error={errors.title} autoFocus />
        <Textarea label="Deskripsi" value={form.description} onChange={set('description')} rows={3} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Tanggal" type="date" value={form.date} onChange={set('date')} error={errors.date} />
          <Input label="Jam" type="time" value={form.time} onChange={set('time')} error={errors.time} />
        </div>
        <Input label="Lokasi" value={form.location} onChange={set('location')} error={errors.location} placeholder="Nama tempat atau tautan Zoom" />
        <Input label="Kapasitas" type="number" min="1" value={form.capacity} onChange={set('capacity')} error={errors.capacity} />
      </form>
    </Modal>
  );
}

function EventCard({ event, members, user, can, onEdit, onDelete, onRsvp }) {
  const status = getEventStatus(event);
  const meta = EVENT_STATUS[status];
  const joined = event.rsvps.includes(user.id);
  const full = event.rsvps.length >= event.capacity;
  const filled = Math.min(100, Math.round((event.rsvps.length / event.capacity) * 100));
  const going = event.rsvps.map((id) => members.find((m) => m.id === id)).filter(Boolean);

  return (
    <article className="flex flex-col rounded-xl border bg-surface p-5">
      <div className="flex gap-3">
        <DateTile date={event.date} muted={status === 'done'} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base font-semibold leading-snug text-ink">{event.title}</h2>
            <Badge tone={meta.tone}>{meta.label}</Badge>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Clock size={14} aria-hidden="true" /> {event.time} WIB
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
            <MapPin size={14} aria-hidden="true" /> <span className="truncate">{event.location}</span>
          </p>
        </div>
      </div>

      {event.description && <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">{event.description}</p>}

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-sm">
          <span className="flex items-center gap-1.5 text-muted">
            <Users size={14} aria-hidden="true" /> {event.rsvps.length} dari {event.capacity} peserta
          </span>
          <div className="flex -space-x-2">
            {going.slice(0, 4).map((m) => (
              <Avatar key={m.id} name={m.name} size="sm" className="ring-2 ring-surface" />
            ))}
          </div>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={filled} aria-valuemin={0} aria-valuemax={100}>
          <div className={cx('h-full rounded-full', full ? 'bg-accent' : 'bg-brand-500')} style={{ width: `${filled}%` }} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
        {status !== 'done' && (
          <Button
            size="sm"
            variant={joined ? 'secondary' : 'primary'}
            disabled={!joined && full}
            onClick={() => onRsvp(event.id, user.id)}
          >
            {joined ? 'Batal ikut' : full ? 'Kuota penuh' : 'Ikut event'}
          </Button>
        )}
        {can('attendance:manage') && status !== 'upcoming' && (
          <Link to={`/attendance/${event.id}`}>
            <Button size="sm" variant="soft" icon={ClipboardCheck}>
              Catat absensi
            </Button>
          </Link>
        )}
        <div className="ml-auto flex gap-1">
          {can('event:create') && (
            <Button variant="ghost" size="icon" aria-label={`Ubah ${event.title}`} onClick={() => onEdit(event)}>
              <Pencil size={16} />
            </Button>
          )}
          {can('event:delete') && (
            <Button variant="ghost" size="icon" aria-label={`Hapus ${event.title}`} onClick={() => onDelete(event)}>
              <Trash2 size={16} className="text-rose-600 dark:text-rose-400" />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Events() {
  const { events, members, addEvent, updateEvent, deleteEvent, toggleRsvp, loading } = useApp();
  const { user, can } = useAuth();

  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [formState, setFormState] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = events.filter(
      (e) =>
        (tab === 'all' || getEventStatus(e) === tab) &&
        (!q || e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q)),
    );
    const active = matches.filter((e) => getEventStatus(e) !== 'done').sort((a, b) => a.date.localeCompare(b.date));
    const done = matches.filter((e) => getEventStatus(e) === 'done').sort((a, b) => b.date.localeCompare(a.date));
    return [...active, ...done];
  }, [events, tab, query]);

  const handleSubmit = (data) => {
    if (formState.event) updateEvent(formState.event.id, data);
    else addEvent(data);
  };

  return (
    <div>
      <PageHeader
        title="Event"
        description="Jadwal kegiatan komunitas. Daftar dengan satu klik."
        actions={
          can('event:create') && (
            <Button icon={Plus} onClick={() => setFormState({})}>
              Buat event
            </Button>
          )
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-lg border bg-surface p-1" role="tablist" aria-label="Filter status event">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cx(
                'whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                tab === t.key ? 'bg-brand-600 text-white' : 'text-muted hover:text-ink',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <SearchBar className="sm:w-72" value={query} onChange={setQuery} placeholder="Cari judul atau lokasi" />
      </div>

      {loading ? (
        <LoadingSkeleton variant="cards" count={6} />
      ) : list.length === 0 ? (
        <div className="rounded-xl border bg-surface">
          <EmptyState
            icon={CalendarDays}
            title="Belum ada event di sini"
            description="Coba filter lain, atau buat event baru untuk komunitas."
            action={can('event:create') && <Button onClick={() => setFormState({})}>Buat event</Button>}
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              members={members}
              user={user}
              can={can}
              onEdit={(ev) => setFormState({ event: ev })}
              onDelete={setDeleting}
              onRsvp={toggleRsvp}
            />
          ))}
        </div>
      )}

      {formState && <EventFormModal event={formState.event} onClose={() => setFormState(null)} onSubmit={handleSubmit} />}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleteEvent(deleting.id)}
        title="Hapus event?"
        message={`"${deleting?.title ?? ''}" akan dihapus beserta RSVP dan catatan absensinya. Tindakan ini tidak bisa dibatalkan.`}
      />
    </div>
  );
}
