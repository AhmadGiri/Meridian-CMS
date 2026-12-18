import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CalendarDays,
  CalendarPlus,
  MapPin,
  Megaphone,
  MessagesSquare,
  Pin,
  UserPlus,
} from 'lucide-react';
import { buttonClass } from '../components/ui/Button.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import LoadingSkeleton from '../components/common/LoadingSkeleton.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import DateTile from '../components/ui/DateTile.jsx';
import Badge from '../components/ui/Badge.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { cx, formatDate, getEventStatus, timeAgo, toDateStr, EVENT_STATUS } from '../utils/helpers';

const tooltipProps = {
  contentStyle: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-line)',
    borderRadius: 8,
    color: 'var(--color-ink)',
    fontSize: 13,
  },
  labelStyle: { color: 'var(--color-ink)', fontWeight: 600 },
  itemStyle: { color: 'var(--color-ink)' },
  cursor: { stroke: 'var(--color-line-strong)' },
};
const tick = { fill: 'var(--color-muted)', fontSize: 12 };
const chartMargin = { top: 8, right: 8, left: -20, bottom: 0 };

function Stat({ label, value, note }) {
  return (
    <div className="bg-surface p-4 lg:px-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-bold tabular-nums text-ink">{value}</dd>
      <dd className="mt-1 text-sm text-muted">{note}</dd>
    </div>
  );
}

function Panel({ title, description, to, className = '', children }) {
  return (
    <section className={cx('min-w-0 rounded-xl border bg-surface p-5', className)}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </div>
        {to && (
          <Link to={to} className="shrink-0 text-sm font-semibold text-link hover:underline">
            Lihat semua
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function greeting(hour) {
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

const QUICK_ACTIONS = [
  { permission: 'event:create', to: '/events', label: 'Buat event', icon: CalendarPlus },
  { permission: 'member:create', to: '/members', label: 'Tambah anggota', icon: UserPlus },
  { permission: 'announcement:create', to: '/announcements', label: 'Buat pengumuman', icon: Megaphone },
];

export default function Dashboard() {
  const { members, events, attendance, announcements, threads, loading } = useApp();
  const { user, can } = useAuth();

  const stats = useMemo(() => {
    const doneIds = events.filter((e) => getEventStatus(e) === 'done').map((e) => e.id);
    const records = attendance.filter((a) => doneIds.includes(a.eventId));
    const present = records.filter((a) => a.status === 'present').length;
    return {
      active: members.filter((m) => m.status === 'active').length,
      upcoming: events.filter((e) => getEventStatus(e) !== 'done').length,
      rate: records.length ? Math.round((present / records.length) * 100) : 0,
      recentPosts: [...threads, ...threads.flatMap((t) => t.replies)].filter(
        (p) => Date.now() - new Date(p.createdAt).getTime() <= 30 * 86400000,
      ).length,
    };
  }, [members, events, attendance, threads]);

  const growth = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 8 }, (_, idx) => {
      const i = 7 - idx;
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const endStr = toDateStr(end);
      return {
        label: end.toLocaleDateString('id-ID', { month: 'short' }),
        total: members.filter((m) => m.joinedAt <= endStr).length,
      };
    });
  }, [members]);

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((e) => getEventStatus(e) !== 'done')
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 4),
    [events],
  );

  const latestAnnouncements = useMemo(
    () =>
      [...announcements]
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [announcements],
  );

  const showAnalytics = can('dashboard:analytics');

  const upcomingList = (
    <Panel title="Event terdekat" to="/events">
      {upcomingEvents.length === 0 ? (
        <EmptyState icon={CalendarDays} title="Belum ada event" description="Event yang dijadwalkan akan muncul di sini." />
      ) : (
        <ul className="divide-y">
          {upcomingEvents.map((e) => {
            const status = EVENT_STATUS[getEventStatus(e)];
            return (
              <li key={e.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <DateTile date={e.date} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{e.title}</p>
                  <p className="flex items-center gap-1 text-sm text-muted">
                    <MapPin size={14} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{e.location}</span>
                  </p>
                </div>
                <Badge tone={status.tone}>{status.label}</Badge>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );

  const announcementList = (
    <Panel title="Pengumuman terbaru" to="/announcements">
      {latestAnnouncements.length === 0 ? (
        <EmptyState icon={Megaphone} title="Belum ada pengumuman" description="Kabar dari pengurus akan muncul di sini." />
      ) : (
        <ul className="divide-y">
          {latestAnnouncements.map((a) => (
            <li key={a.id} className="py-3 first:pt-0 last:pb-0">
              <p className="flex items-start gap-2 text-sm font-semibold text-ink">
                {a.pinned && <Pin size={14} className="mt-0.5 shrink-0 text-accent" aria-label="Disematkan" />}
                {a.title}
              </p>
              <p className="mt-1 line-clamp-1 text-sm text-muted">{a.body}</p>
              <p className="mt-1 text-xs text-muted">{timeAgo(a.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );

  const actions = QUICK_ACTIONS.filter((item) => can(item.permission));
  const now = new Date();

  return (
    <div>
      <PageHeader
        title={`${greeting(now.getHours())}, ${user.name.split(' ')[0]}`}
        description={formatDate(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        actions={
          actions.length ? (
            actions.map((item, i) => (
              <Link
                key={item.to}
                to={item.to}
                state={{ create: true }}
                className={buttonClass({ variant: i === 0 ? 'primary' : 'secondary' })}
              >
                <item.icon size={16} aria-hidden="true" />
                {item.label}
              </Link>
            ))
          ) : (
            <>
              <Link to="/events" className={buttonClass()}>
                <CalendarDays size={16} aria-hidden="true" />
                Lihat event
              </Link>
              <Link to="/forum" className={buttonClass({ variant: 'secondary' })}>
                <MessagesSquare size={16} aria-hidden="true" />
                Buka forum
              </Link>
            </>
          )
        }
      />

      {loading ? (
        <LoadingSkeleton variant="stats" />
      ) : (
        <div className="space-y-5">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-line lg:grid-cols-4">
            <Stat label="Total anggota" value={members.length} note={`${stats.active} aktif`} />
            <Stat label="Event mendatang" value={stats.upcoming} note="termasuk hari ini" />
            <Stat label="Tingkat kehadiran" value={`${stats.rate}%`} note="event yang selesai" />
            <Stat label="Aktivitas komunitas" value={stats.recentPosts} note="postingan forum, 30 hari" />
          </dl>

          {showAnalytics && (
            <Panel title="Pertumbuhan anggota" description="Total anggota di akhir tiap bulan">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={growth} margin={chartMargin}>
                    <CartesianGrid stroke="var(--color-line)" vertical={false} />
                    <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
                    <Tooltip {...tooltipProps} formatter={(v) => [v, 'Anggota']} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke="var(--color-primary)"
                      strokeWidth={2}
                      fill="var(--color-primary)"
                      fillOpacity={0.08}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          )}

          <div className="grid gap-5 lg:grid-cols-2">
            {upcomingList}
            {announcementList}
          </div>
        </div>
      )}
    </div>
  );
}
