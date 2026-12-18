import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarCheck, Check, ClipboardCheck, X } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button, { buttonClass } from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import LoadingSkeleton from '../components/common/LoadingSkeleton.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { cx, EVENT_STATUS, formatDate, getEventStatus } from '../utils/helpers';

function Summary({ label, value, tone }) {
  const tones = {
    brand: 'text-link',
    success: 'text-success',
    danger: 'text-danger',
    muted: 'text-muted',
  };
  return (
    <div className="rounded-xl border bg-surface px-4 py-3">
      <p className="text-sm text-muted">{label}</p>
      <p className={cx('font-display text-2xl font-bold tabular-nums', tones[tone])}>{value}</p>
    </div>
  );
}

function ManageAttendance() {
  const { events, members, attendance, setAttendanceStatus, markAllPresent, loading } = useApp();
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [confirmAll, setConfirmAll] = useState(false);

  const selectable = useMemo(
    () => events.filter((e) => getEventStatus(e) !== 'upcoming').sort((a, b) => b.date.localeCompare(a.date)),
    [events],
  );

  const selected =
    selectable.find((e) => e.id === eventId) ??
    selectable.find((e) => getEventStatus(e) === 'ongoing') ??
    selectable[0];

  if (loading) return <LoadingSkeleton variant="table" count={6} />;

  if (!selected) {
    return (
      <div className="rounded-xl border bg-surface">
        <EmptyState
          icon={ClipboardCheck}
          title="Belum ada event yang bisa diabsen"
          description="Absensi dibuka mulai hari event berlangsung."
          action={
            <Link to="/events" className={buttonClass({ variant: 'secondary' })}>
              Lihat event
            </Link>
          }
        />
      </div>
    );
  }

  const activeMembers = members.filter((m) => m.status === 'active');
  const records = attendance.filter((a) => a.eventId === selected.id);
  const statusOf = (memberId) => records.find((r) => r.memberId === memberId)?.status ?? null;

  const present = activeMembers.filter((m) => statusOf(m.id) === 'present').length;
  const absent = activeMembers.filter((m) => statusOf(m.id) === 'absent').length;
  const pending = activeMembers.length - present - absent;
  const rate = present + absent ? Math.round((present / (present + absent)) * 100) : 0;

  const q = query.trim().toLowerCase();
  const visible = activeMembers.filter((m) => !q || m.name.toLowerCase().includes(q));

  const choose = (memberId, status) => setAttendanceStatus(selected.id, memberId, statusOf(memberId) === status ? null : status);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <aside className="lg:col-span-4">
        <h2 className="mb-3 text-sm font-medium text-muted">Pilih event</h2>
        <ul className="max-h-60 space-y-2 overflow-y-auto p-1 lg:max-h-none">
          {selectable.map((e) => {
            const active = e.id === selected.id;
            const meta = EVENT_STATUS[getEventStatus(e)];
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => navigate(`/attendance/${e.id}`)}
                  aria-current={active ? 'true' : undefined}
                  className={cx(
                    'w-full rounded-lg border p-3 text-left transition-colors',
                    active ? 'border-primary bg-tint' : 'bg-surface hover:border-line-strong',
                  )}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-ink">{e.title}</span>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">{formatDate(e.date)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <section className="min-w-0 space-y-4 lg:col-span-8">
        <div>
          <h2 className="text-xl font-bold text-ink">{selected.title}</h2>
          <p className="text-sm text-muted">
            {formatDate(selected.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, {selected.time} WIB
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Summary label="Hadir" value={present} tone="success" />
          <Summary label="Tidak hadir" value={absent} tone="danger" />
          <Summary label="Belum dicatat" value={pending} tone="muted" />
          <Summary label="Tingkat kehadiran" value={`${rate}%`} tone="brand" />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchBar className="flex-1" value={query} onChange={setQuery} placeholder="Cari nama anggota" />
          <Button variant="soft" icon={Check} onClick={() => {
              // Menimpa catatan "Absen" perlu konfirmasi
              if (absent > 0) setConfirmAll(true);
              else markAllPresent(selected.id, activeMembers.map((m) => m.id));
            }}
          >
            Tandai semua hadir
          </Button>
        </div>

        <ul className="divide-y overflow-hidden rounded-xl border bg-surface">
          {visible.length === 0 && (
            <li>
              <EmptyState title="Anggota tidak ditemukan" description="Coba kata kunci lain." />
            </li>
          )}
          {visible.map((m) => {
            const status = statusOf(m.id);
            const rsvped = selected.rsvps.includes(m.id);
            return (
              <li key={m.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <Avatar name={m.name} />
                <div className="min-w-32 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{m.name}</p>
                  {rsvped && <p className="text-sm text-muted">Sudah RSVP</p>}
                </div>
                <div className="ml-auto flex gap-2" role="group" aria-label={`Absensi ${m.name}`}>
                  <button
                    type="button"
                    aria-pressed={status === 'present'}
                    onClick={() => choose(m.id, 'present')}
                    className={cx(
                      'flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors',
                      status === 'present'
                        ? 'border-success bg-success-soft text-success'
                        : 'text-muted hover:border-success hover:text-success',
                    )}
                  >
                    <Check size={15} aria-hidden="true" /> Hadir
                  </button>
                  <button
                    type="button"
                    aria-pressed={status === 'absent'}
                    onClick={() => choose(m.id, 'absent')}
                    className={cx(
                      'flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors',
                      status === 'absent'
                        ? 'border-danger bg-danger-soft text-danger'
                        : 'text-muted hover:border-danger hover:text-danger',
                    )}
                  >
                    <X size={15} aria-hidden="true" /> Absen
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <ConfirmDialog
        open={confirmAll}
        onClose={() => setConfirmAll(false)}
        onConfirm={() => markAllPresent(selected.id, activeMembers.map((m) => m.id))}
        title="Tandai semua hadir?"
        message={`${absent} anggota yang tercatat tidak hadir akan diubah menjadi hadir.`}
        confirmLabel="Tandai hadir"
        variant="primary"
      />
    </div>
  );
}

function MyAttendance() {
  const { events, attendance, loading } = useApp();
  const { user } = useAuth();

  const rows = events
    .filter((e) => getEventStatus(e) !== 'upcoming')
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((e) => ({
      event: e,
      status: attendance.find((a) => a.eventId === e.id && a.memberId === user.id)?.status ?? null,
    }));

  const counted = rows.filter((r) => r.status);
  const present = counted.filter((r) => r.status === 'present').length;
  const rate = counted.length ? Math.round((present / counted.length) * 100) : 0;

  if (loading) return <LoadingSkeleton variant="table" count={6} />;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Summary label="Event yang kamu hadiri" value={present} tone="success" />
        <Summary label="Event tercatat" value={counted.length} tone="muted" />
        <Summary label="Tingkat kehadiran" value={`${rate}%`} tone="brand" />
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border bg-surface">
          <EmptyState icon={CalendarCheck} title="Belum ada riwayat" description="Riwayat kehadiranmu muncul setelah event berlangsung." />
        </div>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-surface">
          {rows.map(({ event, status }) => (
            <li key={event.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-ink">{event.title}</p>
                <p className="text-sm text-muted">{formatDate(event.date)}</p>
              </div>
              <Badge tone={status === 'present' ? 'success' : status === 'absent' ? 'danger' : 'neutral'}>
                {status === 'present' ? 'Hadir' : status === 'absent' ? 'Tidak hadir' : 'Belum dicatat'}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Attendance() {
  const { can } = useAuth();
  const manage = can('attendance:manage');

  return (
    <div>
      <PageHeader
        title="Absensi"
        description={manage ? 'Catat kehadiran anggota di setiap event.' : 'Riwayat kehadiranmu di event komunitas.'}
      />
      {manage ? <ManageAttendance /> : <MyAttendance />}
    </div>
  );
}
