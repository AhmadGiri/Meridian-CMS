import { NavLink } from 'react-router-dom';
import {
  ClipboardCheck,
  LayoutDashboard,
  Megaphone,
  MessagesSquare,
  CalendarDays,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import Logo from '../common/Logo.jsx';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../context/AppContext.jsx';
import { cx } from '../../utils/helpers';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/members', label: 'Anggota', icon: Users },
  { to: '/events', label: 'Event', icon: CalendarDays },
  { to: '/attendance', label: 'Absensi', icon: ClipboardCheck },
  { to: '/announcements', label: 'Pengumuman', icon: Megaphone },
  { to: '/forum', label: 'Forum', icon: MessagesSquare },
  { to: '/roles', label: 'Peran & akses', icon: ShieldCheck, permission: 'role:view' },
];

export default function Sidebar({ open, onClose }) {
  const { can } = useAuth();
  const { members } = useApp();
  const activeCount = members.filter((m) => m.status === 'active').length;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-brand-950/50 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-900 text-brand-100 transition-transform dark:bg-brand-950',
          'lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="font-display text-xl font-semibold text-white">Meridian</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="rounded-lg p-1.5 text-brand-200 hover:bg-white/10 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Menu utama">
          {NAV.filter((item) => !item.permission || can(item.permission)).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cx(
                  'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-white/10 text-white' : 'text-brand-200 hover:bg-white/5 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-accent" aria-hidden="true" />
                  )}
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="m-3 rounded-xl bg-white/5 p-4">
          <p className="text-sm font-medium text-white">Komunitas Kopi & Kode</p>
          <p className="mt-0.5 text-sm text-brand-200">{activeCount} anggota aktif</p>
        </div>
      </aside>
    </>
  );
}
