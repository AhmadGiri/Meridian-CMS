import { Search } from 'lucide-react';
import { controlClass } from '../ui/Input.jsx';
import { cx } from '../../utils/helpers';

export default function SearchBar({ value, onChange, placeholder = 'Cari...', className = '' }) {
  return (
    <div className={cx('relative', className)}>
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cx(controlClass(), 'h-10 pl-9')}
      />
    </div>
  );
}
