import { cx } from '../../utils/helpers';

// Filter bergaya segmented control. items: [{ key, label }]
export default function Tabs({ items, value, onChange, label }) {
  return (
    <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg border bg-surface p-1" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-pressed={value === item.key}
          onClick={() => onChange(item.key)}
          className={cx(
            'whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold transition-colors duration-150 focus-visible:-outline-offset-2',
            value === item.key ? 'bg-primary text-on-primary' : 'text-muted hover:bg-tint hover:text-ink',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
