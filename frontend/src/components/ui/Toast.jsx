import { AlertCircle, CircleCheck, X } from 'lucide-react';

export function ToastViewport({ toasts, onDismiss }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col gap-2 sm:left-auto sm:w-96"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.type === 'error' ? 'alert' : 'status'}
          className="animate-pop-in pointer-events-auto flex items-start gap-3 rounded-lg border bg-surface py-3 pl-4 pr-2 shadow-lg"
        >
          {t.type === 'error' ? (
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
          ) : (
            <CircleCheck size={18} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
          )}
          <p className="flex-1 text-sm leading-6 text-ink">{t.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Tutup notifikasi"
            className="rounded-md p-1 text-muted hover:bg-tint hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastViewport;
