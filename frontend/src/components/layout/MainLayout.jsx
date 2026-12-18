import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import ErrorState from '../common/ErrorState.jsx';
import useLocalStorage from '../../hooks/useLocalStorage';
import { useApp } from '../../context/AppContext.jsx';
import { cx } from '../../utils/helpers';

export default function MainLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useLocalStorage('sidebar-collapsed', false);
  const { pathname } = useLocation();
  const { loadError, retryLoad } = useApp();
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(closeDrawer, [pathname, closeDrawer]);

  return (
    <div className="min-h-screen">
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Lewati ke konten
      </a>
      <Sidebar open={drawerOpen} onClose={closeDrawer} collapsed={collapsed} />
      <div className={cx('md:pl-18', !collapsed && 'lg:pl-60')}>
        <Topbar
          onMenuClick={() => setDrawerOpen(true)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
        />
        <main id="content" className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
          {loadError ? <ErrorState message={loadError} onRetry={retryLoad} /> : <Outlet />}
        </main>
      </div>
    </div>
  );
}
