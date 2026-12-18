import { cx } from '../../utils/helpers';

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover shadow-xs',
  secondary: 'border border-line bg-surface text-ink shadow-xs hover:bg-surface-2 hover:border-line-strong',
  soft: 'bg-tint text-link hover:bg-line',
  ghost: 'text-muted hover:bg-tint hover:text-ink',
  'ghost-danger': 'text-muted hover:bg-danger-soft hover:text-danger',
  danger: 'bg-danger text-on-danger hover:opacity-90 shadow-xs',
};

const sizes = {
  sm: 'h-8 gap-1.5 px-3 text-sm',
  md: 'h-10 gap-2 px-4 text-sm',
  icon: 'h-9 w-9',
};

export const buttonClass = ({ variant = 'primary', size = 'md', className = '' } = {}) =>
  cx(
    'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-semibold transition-colors duration-150',
    'disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  );

export default function Button({ variant, size = 'md', icon: Icon, className, type = 'button', children, ...props }) {
  return (
    <button type={type} className={buttonClass({ variant, size, className })} {...props}>
      {Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}
