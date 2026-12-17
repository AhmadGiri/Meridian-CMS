import { AlertCircle, Check, X } from 'lucide-react';
import { cx } from '../../utils/helpers';

export function ToastViewport({ toasts, onDismiss }) {
  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-pop-in pointer-events-auto flex items-center gap-3 rounded-xl border bg-surface px-4 py-3 shadow-lg"
        >
          <span
            className={cx(
              'grid h-6 w-6 shrink-0 place-items-center rounded-full text-white',
              t.type === 'error' ? 'bg-rose-600' : 'bg-brand-600',
            )}
          >
            {t.type === 'error' ? <AlertCircle size={14} /> : <Check size={14} />}
          </span>
          <p className="flex-1 text-sm text-ink">{t.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Tutup notifikasi"
            className="rounded p-1 text-muted hover:text-ink"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastViewport;
