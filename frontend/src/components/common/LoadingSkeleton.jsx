import { cx } from '../../utils/helpers';

export function Skeleton({ className = '' }) {
  return <div className={cx('animate-pulse rounded-md bg-tint', className)} />;
}

function TableRows({ count }) {
  return (
    <div className="divide-y rounded-xl border bg-surface">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4">
          <Skeleton className="h-9 w-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="hidden h-5 w-16 rounded-full sm:block" />
          <Skeleton className="hidden h-5 w-20 sm:block" />
        </div>
      ))}
    </div>
  );
}

function Cards({ count }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-4 rounded-xl border bg-surface p-5">
          <div className="flex gap-3">
            <Skeleton className="h-14 w-12 rounded-lg" />
            <div className="flex-1 space-y-2 pt-1">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-8 w-24" />
        </div>
      ))}
    </div>
  );
}

function Stats() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-line lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3 bg-surface p-4">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  );
}

export default function LoadingSkeleton({ variant = 'table', count = 6 }) {
  return (
    <div role="status" aria-label="Memuat data">
      <Variant variant={variant} count={count} />
    </div>
  );
}

function Variant({ variant, count }) {
  if (variant === 'cards') return <Cards count={count} />;
  if (variant === 'stats') return <Stats />;
  return <TableRows count={count} />;
}
