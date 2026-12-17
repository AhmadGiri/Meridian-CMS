import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/common/Logo.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { useAuth } from '../hooks/useAuth';
import { isValidEmail } from '../utils/helpers';

function NodeMap() {
  return (
    <svg viewBox="0 0 400 300" className="w-full max-w-md" aria-hidden="true">
      <g stroke="#78bbb0" strokeWidth="1.5" strokeOpacity="0.55" fill="none">
        <path d="M70 70 L190 40 L300 90 L330 200 L210 250 L90 200 Z" />
        <path d="M190 40 L210 250" />
        <path d="M70 70 L330 200" />
        <path d="M300 90 L90 200" />
      </g>
      <circle cx="70" cy="70" r="9" fill="#e9a23b" />
      <circle cx="190" cy="40" r="6" fill="#a9d6cd" />
      <circle cx="300" cy="90" r="8" fill="#ffffff" />
      <circle cx="330" cy="200" r="6" fill="#a9d6cd" />
      <circle cx="210" cy="250" r="10" fill="#ffffff" />
      <circle cx="90" cy="200" r="7" fill="#78bbb0" />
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
    if (Object.keys(next).length) return;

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
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="flex flex-col justify-between bg-brand-900 p-8 text-brand-100 dark:bg-brand-950 lg:p-12">
        <div className="flex items-center gap-2.5">
          <Logo className="h-9 w-9" />
          <span className="font-display text-2xl font-semibold text-white">Meridian</span>
        </div>

        <div className="my-6 space-y-6">
          <NodeMap />
          <div>
            <h1 className="max-w-md text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Anggota, event, dan obrolan komunitas dalam satu tempat.
            </h1>
            <p className="mt-3 max-w-md text-brand-200">
              Catat siapa yang hadir, umumkan kabar penting, dan lihat komunitasmu tumbuh dari bulan ke bulan.
            </p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-semibold text-ink">Masuk ke Meridian</h2>
          <p className="mt-1 text-sm text-muted">Gunakan email dan kata sandi akunmu.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {errors.form && (
              <div role="alert" className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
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
