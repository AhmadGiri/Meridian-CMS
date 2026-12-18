import { useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react';
import Avatar from '../ui/Avatar.jsx';
import Badge from '../ui/Badge.jsx';
import useDropdown from '../../hooks/useDropdown';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../context/AppContext.jsx';
import { ROLES } from '../../utils/permissions';
import { cx } from '../../utils/helpers';

const TITLES = {
  dashboard: 'Dashboard',
  members: 'Anggota',
  events: 'Event',
  attendance: 'Absensi',
  announcements: 'Pengumuman',
  forum: 'Forum diskusi',
  roles: 'Peran & akses',
};

const iconButton = 'rounded-lg p-2 text-muted transition-colors hover:bg-tint hover:text-ink';
const menuPanel = 'animate-pop-in absolute right-0 mt-2 overflow-hidden rounded-lg border bg-surface shadow-lg';
const menuItem = 'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-tint';

function ThemeToggle() {
  const { theme, setTheme } = useApp();

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      title={isDark ? 'Mode terang' : 'Mode gelap'}
      className={iconButton}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export default function Topbar({ onMenuClick, collapsed, onToggleCollapse }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { open, setOpen, ref } = useDropdown();

  const title = TITLES[pathname.split('/')[1]] ?? 'Meridian';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-surface px-4 lg:px-8">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onMenuClick} aria-label="Buka menu" className={cx(iconButton, '-ml-2 md:hidden')}>
          <Menu size={18} />
        </button>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
          className={cx(iconButton, '-ml-2 hidden lg:block')}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <p className="font-display text-sm font-bold text-ink">{title}</p>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <div className="relative" ref={ref}>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label={`Menu akun ${user.name}`}
            className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-tint sm:pr-3"
          >
            <Avatar name={user.name} size="sm" />
            <span className="hidden text-sm font-semibold text-ink sm:block">{user.name}</span>
          </button>

          {open && (
            <div role="menu" className={cx(menuPanel, 'w-64')}>
              <div className="border-b px-4 py-3">
                <p className="text-sm font-semibold text-ink">{user.name}</p>
                <p className="truncate text-sm text-muted">{user.email}</p>
                <Badge tone={ROLES[user.role].tone} className="mt-2">
                  {ROLES[user.role].label}
                </Badge>
              </div>
              <div className="p-1">
                <button type="button" role="menuitem" onClick={handleLogout} className={cx(menuItem, 'text-danger')}>
                  <LogOut size={16} aria-hidden="true" />
                  Keluar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
