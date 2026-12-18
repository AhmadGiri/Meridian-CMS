import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ClipboardCheck, Clock, MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingSkeleton from '../components/common/LoadingSkeleton.jsx';
import Button, { buttonClass } from '../components/ui/Button.jsx';
import Tabs from '../components/common/Tabs.jsx';
import useCreateIntent from '../hooks/useCreateIntent';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import DateTile from '../components/ui/DateTile.jsx';
import Modal from '../components/ui/Modal.jsx';
import Input, { Textarea } from '../components/ui/Input.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { cx, EVENT_STATUS, focusFirstError, getEventStatus, todayStr } from '../utils/helpers';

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
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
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
    if (Object.keys(next).length) return focusFirstError(e.currentTarget);
    setSaving(true);
    const ok = await onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      capacity,
    });
    if (ok) onClose();
    else setSaving(false);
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
          <Button type="submit" form="event-form" disabled={saving}>
            {saving ? 'Menyimpan…' : event ? 'Simpan perubahan' : 'Buat event'}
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

function FeaturedEvent({ event, members, user, can, onEdit, onDelete, onRsvp }) {
  const status = getEventStatus(event);
  const meta = EVENT_STATUS[status];
  const joined = event.rsvps.includes(user.id);
  const full = event.rsvps.length >= event.capacity;
  const filled = Math.min(100, Math.round((event.rsvps.length / event.capacity) * 100));
  const going = event.rsvps.map((id) => members.find((m) => m.id === id)).filter(Boolean);

  return (
    <article className="mb-6 rounded-xl border border-l-2 border-l-accent bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 flex-1 gap-4">
          <DateTile date={event.date} />
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-accent">Event terdekat</span>
              <Badge tone={meta.tone}>{meta.label}</Badge>
            </div>
            <h2 className="text-lg font-bold leading-snug text-ink sm:text-xl">{event.title}</h2>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              <span className="flex items-center gap-1.5">
                <Clock size={14} aria-hidden="true" /> {event.time} WIB
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin size={14} aria-hidden="true" /> {event.location}
              </span>
            </div>
            {event.description && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{event.description}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-3 lg:w-64 lg:border-l lg:pl-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted">
                <Users size={14} aria-hidden="true" /> {event.rsvps.length} / {event.capacity}
              </span>
              <div className="flex -space-x-2">
                {going.slice(0, 4).map((m) => (
                  <Avatar key={m.id} name={m.name} size="sm" className="ring-2 ring-surface" />
                ))}
              </div>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={filled} aria-valuemin={0} aria-valuemax={100}>
              <div className={cx('h-full rounded-full', full ? 'bg-accent' : 'bg-primary')} style={{ width: `${filled}%` }} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
              <Link to={`/attendance/${event.id}`} className={buttonClass({ variant: 'soft', size: 'sm' })}>
                <ClipboardCheck size={16} aria-hidden="true" />
                Catat absensi
              </Link>
            )}
            <div className="ml-auto flex gap-1">
              {can('event:create') && (
                <Button variant="ghost" size="icon" aria-label={`Ubah ${event.title}`} onClick={() => onEdit(event)}>
                  <Pencil size={16} />
                </Button>
              )}
              {can('event:delete') && (
                <Button variant="ghost-danger" size="icon" aria-label={`Hapus ${event.title}`} onClick={() => onDelete(event)}>
                  <Trash2 size={16} />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function EventRow({ event, user, can, onEdit, onDelete, onRsvp, muted = false }) {
  const status = getEventStatus(event);
  const meta = EVENT_STATUS[status];
  const joined = event.rsvps.includes(user.id);
  const full = event.rsvps.length >= event.capacity;

  return (
    <li className={cx('flex flex-col gap-3 py-4 sm:flex-row sm:items-center', muted && 'opacity-80')}>
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <DateTile date={event.date} muted={muted} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-bold text-ink sm:text-base">{event.title}</h3>
            <Badge tone={meta.tone}>{meta.label}</Badge>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted sm:text-sm">
            <span className="flex items-center gap-1">
              <Clock size={13} aria-hidden="true" /> {event.time} WIB
            </span>
            <span className="flex items-center gap-1 truncate">
              <MapPin size={13} aria-hidden="true" /> <span className="truncate">{event.location}</span>
            </span>
            <span className="flex items-center gap-1">
              <Users size={13} aria-hidden="true" /> {event.rsvps.length}/{event.capacity}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-4">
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
          <Link to={`/attendance/${event.id}`} className={buttonClass({ variant: 'soft', size: 'sm' })}>
            <ClipboardCheck size={15} aria-hidden="true" />
            Absensi
          </Link>
        )}
        {can('event:create') && (
          <Button variant="ghost" size="icon" aria-label={`Ubah ${event.title}`} onClick={() => onEdit(event)}>
            <Pencil size={15} />
          </Button>
        )}
        {can('event:delete') && (
          <Button variant="ghost-danger" size="icon" aria-label={`Hapus ${event.title}`} onClick={() => onDelete(event)}>
            <Trash2 size={15} />
          </Button>
        )}
      </div>
    </li>
  );
}

export default function Events() {
  const { events, members, addEvent, updateEvent, deleteEvent, toggleRsvp, loading } = useApp();
  const { user, can } = useAuth();

  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [formState, setFormState] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useCreateIntent(can('event:create'), () => setFormState({}));

  const { featured, restActive, done } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = events.filter(
      (e) =>
        (tab === 'all' || getEventStatus(e) === tab) &&
        (!q || e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q)),
    );
    const activeList = matches
      .filter((e) => getEventStatus(e) !== 'done')
      .sort((a, b) => a.date.localeCompare(b.date));
    const doneList = matches
      .filter((e) => getEventStatus(e) === 'done')
      .sort((a, b) => b.date.localeCompare(a.date));

    const showFeatured = activeList.length > 0 && tab !== 'done';
    return {
      featured: showFeatured ? activeList[0] : null,
      restActive: showFeatured ? activeList.slice(1) : activeList,
      done: doneList,
    };
  }, [events, tab, query]);

  const totalCount = (featured ? 1 : 0) + restActive.length + done.length;

  const handleSubmit = (data) => {
    if (formState.event) return updateEvent(formState.event.id, data);
    return addEvent(data);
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
        <Tabs items={TABS} value={tab} onChange={setTab} label="Filter status event" />
        <SearchBar className="sm:w-72" value={query} onChange={setQuery} placeholder="Cari judul atau lokasi" />
      </div>

      {loading ? (
        <LoadingSkeleton variant="cards" count={4} />
      ) : totalCount === 0 ? (
        <div className="rounded-xl border bg-surface">
          <EmptyState
            icon={CalendarDays}
            title="Belum ada event di sini"
            description="Coba filter lain, atau buat event baru untuk komunitas."
            action={can('event:create') && <Button onClick={() => setFormState({})}>Buat event</Button>}
          />
        </div>
      ) : (
        <div>
          {featured && (
            <FeaturedEvent
              event={featured}
              members={members}
              user={user}
              can={can}
              onEdit={(ev) => setFormState({ event: ev })}
              onDelete={setDeleting}
              onRsvp={toggleRsvp}
            />
          )}

          {restActive.length > 0 && (
            <section className="mb-6">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">
                Jadwal berikutnya
              </h2>
              <ul className="divide-y rounded-xl border bg-surface px-4 sm:px-5">
                {restActive.map((e) => (
                  <EventRow
                    key={e.id}
                    event={e}
                    user={user}
                    can={can}
                    onEdit={(ev) => setFormState({ event: ev })}
                    onDelete={setDeleting}
                    onRsvp={toggleRsvp}
                  />
                ))}
              </ul>
            </section>
          )}

          {done.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">
                Event selesai
              </h2>
              <ul className="divide-y rounded-xl border bg-surface px-4 sm:px-5">
                {done.map((e) => (
                  <EventRow
                    key={e.id}
                    event={e}
                    user={user}
                    can={can}
                    onEdit={(ev) => setFormState({ event: ev })}
                    onDelete={setDeleting}
                    onRsvp={toggleRsvp}
                    muted
                  />
                ))}
              </ul>
            </section>
          )}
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
