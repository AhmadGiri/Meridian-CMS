import { Search } from 'lucide-react';
import { cx } from '../../utils/helpers';

export default function SearchBar({ value, onChange, placeholder = 'Cari...', className = '' }) {
  return (
    <div className={cx('relative', className)}>
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 w-full rounded-lg border bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-muted/70 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
      />
    </div>
  );
}
