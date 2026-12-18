import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../ui/Button.jsx';

export default function Pagination({ page, pageSize, total, onPageChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 sm:flex-row">
      <p className="text-sm text-muted">
        Menampilkan {from}–{to} dari {total}
      </p>
      {pages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Halaman sebelumnya"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft size={18} />
          </Button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={
                p === page
                  ? 'h-9 min-w-9 rounded-lg bg-primary px-2 text-sm font-semibold text-on-primary'
                  : 'h-9 min-w-9 rounded-lg px-2 text-sm text-muted hover:bg-tint hover:text-ink'
              }
            >
              {p}
            </button>
          ))}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Halaman berikutnya"
            disabled={page >= pages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight size={18} />
          </Button>
        </div>
      )}
    </div>
  );
}
