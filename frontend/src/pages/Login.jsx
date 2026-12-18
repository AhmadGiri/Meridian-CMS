import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/common/Logo.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { useAuth } from '../hooks/useAuth';
import { focusFirstError, isValidEmail } from '../utils/helpers';

// Garis bujur yang samar: satu-satunya ornamen di aplikasi
function Meridians() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="pointer-events-none absolute -bottom-40 -right-40 hidden w-[36rem] opacity-25 lg:block"
      aria-hidden="true"
      fill="none"
    >
      <g className="stroke-sidebar-muted">
        <circle cx="200" cy="200" r="190" />
        <ellipse cx="200" cy="200" rx="140" ry="190" />
        <ellipse cx="200" cy="200" rx="45" ry="190" />
        <path d="M10 200h380M36 105h328M36 295h328" />
      </g>
      <ellipse cx="200" cy="200" rx="95" ry="190" strokeWidth="2" className="stroke-sidebar-accent" />
    </svg>
  );
}

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.email.trim()) next.email = 'Email wajib diisi';
    else if (!isValidEmail(form.email.trim())) next.email = 'Format email belum benar';
    if (!form.password) next.password = 'Kata sandi wajib diisi';
    setErrors(next);
    if (Object.keys(next).length) return focusFirstError(e.currentTarget);

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(location.state?.from?.pathname ?? '/dashboard', { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr] bg-surface lg:grid-cols-2 lg:grid-rows-1">
      <section className="relative flex flex-col justify-between gap-8 overflow-hidden bg-sidebar p-6 text-sidebar-muted sm:p-8 lg:p-12">
        <div className="flex items-center gap-3">
          <Logo className="h-8 w-8" />
          <span className="font-display text-xl font-bold text-sidebar-ink">Meridian</span>
        </div>
        <div className="relative">
          <h1 className="max-w-md text-2xl font-bold leading-tight text-sidebar-ink sm:text-4xl">
            Anggota, event, dan obrolan komunitas dalam satu tempat.
          </h1>
          <p className="mt-4 hidden max-w-md sm:block">
            Catat siapa yang hadir, umumkan kabar penting, dan lihat komunitasmu tumbuh dari bulan ke bulan.
          </p>
        </div>
        <p className="relative hidden text-sm lg:block">Komunitas Kopi & Kode</p>
        <Meridians />
      </section>

      <section className="flex items-start justify-center p-6 sm:p-12 lg:items-center">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-ink">Masuk ke Meridian</h2>
          <p className="mt-1 text-sm text-muted">Gunakan email dan kata sandi akunmu.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {errors.form && (
              <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
                {errors.form}
              </div>
            )}
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={set('email')}
              error={errors.email}
              autoFocus
            />
            <Input
              label="Kata sandi"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={set('password')}
              error={errors.password}
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Memproses…' : 'Masuk'}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
