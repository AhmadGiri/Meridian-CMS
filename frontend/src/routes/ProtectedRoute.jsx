import { Link, Navigate, useLocation } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import EmptyState from '../components/common/EmptyState.jsx';
import { buttonClass } from '../components/ui/Button.jsx';

export default function ProtectedRoute({ children, permission }) {
  const { user, can, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <div className="grid min-h-screen place-items-center text-sm text-muted">Memuat…</div>;

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  if (permission && !can(permission)) {
    return (
      <EmptyState
        icon={Lock}
        title="Kamu belum punya akses ke halaman ini"
        description="Hubungi admin komunitas kalau kamu merasa perlu akses."
        action={
          <Link to="/dashboard" className={buttonClass({ variant: 'secondary' })}>
            Kembali ke dashboard
          </Link>
        }
      />
    );
  }

  return children;
}
