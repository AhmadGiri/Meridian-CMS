import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalendarCheck, CalendarDays, MapPin, MessagesSquare, Pin, Users } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import LoadingSkeleton from '../components/common/LoadingSkeleton.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import DateTile from '../components/ui/DateTile.jsx';
import Badge from '../components/ui/Badge.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { addDays, formatDate, getEventStatus, timeAgo, toDateStr, EVENT_STATUS } from '../utils/helpers';

const tooltipStyle = {
  contentStyle: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-line)',
    borderRadius: 8,
    color: 'var(--color-ink)',
    fontSize: 13,
  },
  labelStyle: { color: 'var(--color-ink)', fontWeight: 600 },
  cursor: { fill: 'var(--color-surface-2)' },
};
const tick = { fill: 'var(--color-muted)', fontSize: 12 };

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="rounded-xl border bg-surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-tint text-link">
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </div>
  );
}

function ChartCard({ title, description, className = '', children }) {
  return (
    <section className={`rounded-xl border bg-surface p-5 ${className}`}>
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mb-4 text-sm text-muted">{description}</p>
      <div className="h-64">{children}</div>
    </section>
  );
}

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
      replies: threads.reduce((sum, t) => sum + t.replies.length, 0),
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

  const attendancePerEvent = useMemo(
    () =>
      events
        .filter((e) => getEventStatus(e) === 'done')
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-6)
        .map((e) => {
          const records = attendance.filter((a) => a.eventId === e.id);
          const present = records.filter((a) => a.status === 'present').length;
          return {
            title: e.title,
            label: formatDate(e.date, { day: 'numeric', month: 'short' }),
            rate: records.length ? Math.round((present / records.length) * 100) : 0,
          };
        }),
    [events, attendance],
  );

  const forumActivity = useMemo(() => {
    const dayMs = 86400000;
    const now = Date.now();
    const stamps = {
      threads: threads.map((t) => new Date(t.createdAt).getTime()),
      replies: threads.flatMap((t) => t.replies.map((r) => new Date(r.createdAt).getTime())),
    };
    return Array.from({ length: 6 }, (_, idx) => {
      const i = 5 - idx;
      const end = now - i * 7 * dayMs;
      const start = end - 7 * dayMs;
      const inRange = (ts) => ts > start && ts <= end;
      return {
        label: formatDate(addDays(-(i * 7 + 6)), { day: 'numeric', month: 'short' }),
        Thread: stamps.threads.filter(inRange).length,
        Balasan: stamps.replies.filter(inRange).length,
      };
    });
  }, [threads]);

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
    <section className="rounded-xl border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">Event terdekat</h2>
        <Link to="/events" className="text-sm font-medium text-link hover:underline">
          Lihat semua
        </Link>
      </div>
      {upcomingEvents.length === 0 ? (
        <EmptyState icon={CalendarDays} title="Belum ada event" description="Event yang dijadwalkan akan muncul di sini." />
      ) : (
        <ul className="space-y-4">
          {upcomingEvents.map((e) => {
            const status = EVENT_STATUS[getEventStatus(e)];
            return (
              <li key={e.id} className="flex items-center gap-3">
                <DateTile date={e.date} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{e.title}</p>
                  <p className="flex items-center gap-1 truncate text-sm text-muted">
                    <MapPin size={13} aria-hidden="true" /> {e.location}
                  </p>
                </div>
                <Badge tone={status.tone}>{status.label}</Badge>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );

  const announcementList = (
    <section className="rounded-xl border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">Pengumuman terbaru</h2>
        <Link to="/announcements" className="text-sm font-medium text-link hover:underline">
          Lihat semua
        </Link>
      </div>
      <ul className="divide-y">
        {latestAnnouncements.map((a) => (
          <li key={a.id} className="py-3 first:pt-0 last:pb-0">
            <p className="flex items-start gap-1.5 text-sm font-medium text-ink">
              {a.pinned && <Pin size={14} className="mt-0.5 shrink-0 text-accent" aria-label="Disematkan" />}
              {a.title}
            </p>
            <p className="mt-0.5 text-sm text-muted">{timeAgo(a.createdAt)}</p>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div>
      <PageHeader
        title={`Halo, ${user.name.split(' ')[0]}`}
        description="Ringkasan kondisi komunitas kamu hari ini."
      />

      {loading ? (
        <LoadingSkeleton variant="stats" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={Users} label="Anggota aktif" value={stats.active} note={`dari ${members.length} anggota terdaftar`} />
            <StatCard icon={CalendarDays} label="Event mendatang" value={stats.upcoming} note="termasuk yang berlangsung hari ini" />
            <StatCard icon={CalendarCheck} label="Rata-rata kehadiran" value={`${stats.rate}%`} note="dari semua event yang selesai" />
            <StatCard icon={MessagesSquare} label="Thread forum" value={threads.length} note={`${stats.replies} balasan terkumpul`} />
          </div>

          {showAnalytics ? (
            <>
              <div className="grid gap-4 lg:grid-cols-3">
                <ChartCard
                  className="lg:col-span-2"
                  title="Pertumbuhan anggota"
                  description="Total anggota di akhir tiap bulan"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={growth} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-brand-500)" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="var(--color-brand-500)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="var(--color-line)" vertical={false} />
                      <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
                      <Tooltip {...tooltipStyle} formatter={(v) => [v, 'Anggota']} />
                      <Area
                        type="monotone"
                        dataKey="total"
                        stroke="var(--color-brand-500)"
                        strokeWidth={2.5}
                        fill="url(#growthFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Kehadiran per event" description="Persentase anggota yang hadir">
                  {attendancePerEvent.length === 0 ? (
                    <EmptyState icon={CalendarCheck} title="Belum ada data absensi" />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={attendancePerEvent} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                        <CartesianGrid stroke="var(--color-line)" vertical={false} />
                        <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} unit="%" tick={tick} axisLine={false} tickLine={false} />
                        <Tooltip
                          {...tooltipStyle}
                          formatter={(v) => [`${v}%`, 'Kehadiran']}
                          labelFormatter={(l, payload) => payload?.[0]?.payload.title ?? l}
                        />
                        <Bar dataKey="rate" fill="var(--color-brand-500)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </ChartCard>
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                <ChartCard
                  className="lg:col-span-2"
                  title="Aktivitas forum"
                  description="Thread dan balasan baru per minggu"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={forumActivity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid stroke="var(--color-line)" vertical={false} />
                      <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
                      <Tooltip {...tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: 13, color: 'var(--color-muted)' }} />
                      <Bar dataKey="Thread" fill="var(--color-brand-500)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Balasan" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
                {upcomingList}
              </div>

              {announcementList}
            </>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {upcomingList}
              {announcementList}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
