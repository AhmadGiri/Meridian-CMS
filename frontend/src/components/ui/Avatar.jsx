import { cx, initials } from '../../utils/helpers';

const sizes = { sm: 'h-7 w-7 text-xs', md: 'h-9 w-9 text-sm', lg: 'h-12 w-12 text-base' };

export default function Avatar({ name = '?', size = 'md', className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'inline-grid shrink-0 place-items-center rounded-full border bg-tint font-semibold text-link',
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
