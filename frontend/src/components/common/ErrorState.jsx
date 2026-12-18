import { RotateCw, TriangleAlert } from 'lucide-react';
import Button from '../ui/Button.jsx';

export default function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-xl border bg-surface px-6 py-12 text-center">
      <TriangleAlert size={24} className="text-danger" aria-hidden="true" />
      <h2 className="mt-3 text-base font-bold text-ink">Data tidak bisa dimuat</h2>
      <p className="mt-1 max-w-sm text-sm text-muted">{message}. Periksa koneksi ke server, lalu coba lagi.</p>
      <Button className="mt-4" variant="secondary" icon={RotateCw} onClick={onRetry}>
        Coba lagi
      </Button>
    </div>
  );
}
