import { useId } from 'react';
import { cx } from '../../utils/helpers';

const control =
  'w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-muted/70 transition-colors ' +
  'focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25';

function Field({ id, label, error, hint, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
      ) : (
        hint && <p className="text-sm text-muted">{hint}</p>
      )}
    </div>
  );
}

export default function Input({ label, error, hint, className = '', ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        className={cx(control, 'h-10', error ? 'border-rose-400' : 'border-line', className)}
        {...props}
      />
    </Field>
  );
}

export function Textarea({ label, error, hint, className = '', rows = 4, ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cx(control, 'py-2.5', error ? 'border-rose-400' : 'border-line', className)}
        {...props}
      />
    </Field>
  );
}

export function Select({ label, error, hint, className = '', children, ...props }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className={cx(control, 'h-10', error ? 'border-rose-400' : 'border-line', className)}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}

export function Checkbox({ label, className = '', ...props }) {
  return (
    <label className={cx('flex cursor-pointer items-center gap-2.5 text-sm text-ink', className)}>
      <input type="checkbox" className="h-4 w-4 rounded border-line accent-brand-600" {...props} />
      {label}
    </label>
  );
}
