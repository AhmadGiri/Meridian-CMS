import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  Megaphone,
  MessagesSquare,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import Logo from '../common/Logo.jsx';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../context/AppContext.jsx';
import { cx } from '../../utils/helpers';

const NAV = [
  { items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    title: 'Komunitas',
    items: [
      { to: '/members', label: 'Anggota', icon: Users },
      { to: '/events', label: 'Event', icon: CalendarDays },
      { to: '/attendance', label: 'Absensi', icon: ClipboardCheck },
    ],
  },
  {
    title: 'Komunikasi',
    items: [
      { to: '/announcements', label: 'Pengumuman', icon: Megaphone },
      { to: '/forum', label: 'Forum', icon: MessagesSquare },
    ],
  },
  { title: 'Pengaturan', items: [{ to: '/roles', label: 'Peran & akses', icon: ShieldCheck, permission: 'role:view' }] },
];

export default function Sidebar({ open, onClose, collapsed }) {
  const { can } = useAuth();
  const { members } = useApp();
  const activeCount = members.filter((m) => m.status === 'active').length;
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    const desktop = window.matchMedia('(min-width: 768px)');
    const onResize = (e) => e.matches && onClose();
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onResize);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
      opener?.focus?.();
    };
  }, [open, onClose]);

  // Label disembunyikan pada rail tablet, dan di desktop saat sidebar diciutkan
  const label = cx('md:sr-only', !collapsed && 'lg:not-sr-only');
  const center = cx('md:justify-center', !collapsed && 'lg:justify-start');

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-scrim md:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-muted transition-[translate,visibility] duration-200',
          'md:visible md:w-18 md:translate-x-0',
          !collapsed && 'lg:w-60',
          open ? 'visible translate-x-0' : 'invisible -translate-x-full',
        )}
      >
        <div className={cx('flex h-16 items-center gap-3 border-b border-sidebar-line px-5', center)}>
          <Logo />
          <span className={cx('font-display text-lg font-bold text-sidebar-ink', label)}>Meridian</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="ml-auto rounded-lg p-2 hover:bg-sidebar-hover hover:text-sidebar-ink md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label="Menu utama">
          {NAV.map((group) => {
            const items = group.items.filter((item) => !item.permission || can(item.permission));
            if (!items.length) return null;
            return (
              <div key={group.title ?? 'main'} className="space-y-1">
                {group.title && <p className={cx('px-3 pb-1 text-xs font-semibold', label)}>{group.title}</p>}
                {items.map(({ to, label: text, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    title={text}
                    className={({ isActive }) =>
                      cx(
                        'relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-sidebar-accent',
                        center,
                        isActive
                          ? 'bg-sidebar-active text-sidebar-ink before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-sidebar-accent'
                          : 'hover:bg-sidebar-hover hover:text-sidebar-ink',
                      )
                    }
                  >
                    <Icon size={18} className="shrink-0" aria-hidden="true" />
                    <span className={label}>{text}</span>
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        <div className={cx('border-t border-sidebar-line px-6 py-4 md:hidden', !collapsed && 'lg:block')}>
          <p className="text-sm font-semibold text-sidebar-ink">Komunitas Kopi & Kode</p>
          <p className="mt-1 text-sm">{activeCount} anggota aktif</p>
        </div>
      </aside>
    </>
  );
}
