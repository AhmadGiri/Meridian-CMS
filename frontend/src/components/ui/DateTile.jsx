import { cx, parseDate } from '../../utils/helpers';

export default function DateTile({ date, muted = false }) {
  const d = parseDate(date);
  return (
    <div
      className={cx(
        'flex h-14 w-12 shrink-0 flex-col items-center justify-center rounded-lg border bg-surface-2',
        muted ? 'text-muted' : 'text-ink',
      )}
    >
      <span className="font-display text-lg font-bold leading-none tabular-nums">{d.getDate()}</span>
      <span className="mt-1 text-xs text-muted">{d.toLocaleDateString('id-ID', { month: 'short' })}</span>
    </div>
  );
}
