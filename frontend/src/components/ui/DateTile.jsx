import { cx, parseDate } from '../../utils/helpers';

export default function DateTile({ date, muted = false }) {
  const d = parseDate(date);
  return (
    <div
      className={cx(
        'flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl',
        muted ? 'bg-surface-2 text-muted' : 'bg-brand-600 text-white',
      )}
    >
      <span className="font-display text-xl font-semibold leading-none">{d.getDate()}</span>
      <span className="mt-1 text-xs">{d.toLocaleDateString('id-ID', { month: 'short' })}</span>
    </div>
  );
}
