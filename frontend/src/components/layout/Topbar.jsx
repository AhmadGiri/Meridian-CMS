import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Moon, Sun } from 'lucide-react';
import Avatar from '../ui/Avatar.jsx';
import Badge from '../ui/Badge.jsx';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../context/AppContext.jsx';
import { ROLES } from '../../utils/permissions';

const TITLES = {
  dashboard: 'Dashboard',
  members: 'Anggota',
  events: 'Event',
  attendance: 'Absensi',
  announcements: 'Pengumuman',
  forum: 'Forum diskusi',
  roles: 'Peran & akses',
};

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const title = TITLES[pathname.split('/')[1]] ?? 'Si';

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-canvas/85 px-4 backdrop-blur lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu"
          className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink lg:hidden"
        >
          <Menu size={20} />
        </button>
        <p className="font-display text-lg font-semibold text-ink">{title}</p>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink"
        >
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 hover:bg-surface-2"
          >
            <Avatar name={user.name} size="sm" />
            <span className="hidden text-sm font-medium text-ink sm:block">{user.name}</span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="animate-pop-in absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border bg-surface shadow-lg"
            >
              <div className="border-b px-4 py-3">
                <p className="text-sm font-medium text-ink">{user.name}</p>
                <p className="text-sm text-muted">{user.email}</p>
                <Badge tone={ROLES[user.role].tone} className="mt-2">
                  {ROLES[user.role].label}
                </Badge>
              </div>
              <div className="p-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-surface-2 dark:text-rose-400"
                >
                  <LogOut size={16} />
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
