import { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cx } from '../../utils/helpers';

export const controlClass = (error) =>
  cx(
    'w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-muted transition-colors duration-150',
    'focus:outline-none focus:ring-3 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted',
    error
      ? 'border-danger focus:border-danger focus:ring-danger/20'
      : 'border-line-strong/60 hover:border-line-strong focus:border-secondary focus:ring-secondary/25',
  );

function Field({ id, label, error, hint, children }) {
  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-msg`} className="flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-msg`} className="text-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

const a11y = (id, error, hint) => ({
  id,
  'aria-invalid': Boolean(error),
  'aria-describedby': error || hint ? `${id}-msg` : undefined,
});

export default function Input({ label, error, hint, className = '', ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <input {...a11y(id, error, hint)} className={cx(controlClass(error), 'h-10', className)} {...props} />
    </Field>
  );
}

export function Textarea({ label, error, hint, className = '', rows = 4, ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <textarea {...a11y(id, error, hint)} rows={rows} className={cx(controlClass(error), 'py-2', className)} {...props} />
    </Field>
  );
}

export function Select({ label, error, hint, className = '', children, ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <select {...a11y(id, error, hint)} className={cx(controlClass(error), 'h-10', className)} {...props}>
        {children}
      </select>
    </Field>
  );
}

export function Checkbox({ label, className = '', ...props }) {
  return (
    <label className={cx('flex cursor-pointer items-center gap-2 text-sm text-ink', className)}>
      <input type="checkbox" className="h-4 w-4 rounded accent-primary" {...props} />
      {label}
    </label>
  );
}
