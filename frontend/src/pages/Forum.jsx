import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Lock, MessageSquare, MessagesSquare, Pin, Plus } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingSkeleton from '../components/common/LoadingSkeleton.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Modal from '../components/ui/Modal.jsx';
import Input, { Select, Textarea } from '../components/ui/Input.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { THREAD_CATEGORIES } from '../constants/threads';
import { cx, timeAgo } from '../utils/helpers';

export const CATEGORY_TONES = {
  Umum: 'brand',
  'Tanya jawab': 'info',
  Showcase: 'warning',
  Santai: 'neutral',
};

const lastActivity = (t) => t.replies.at(-1)?.createdAt ?? t.createdAt;

function ThreadFormModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ title: '', body: '', category: THREAD_CATEGORIES[0] });
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Judul thread wajib diisi';
    if (!form.body.trim()) next.body = 'Isi thread wajib diisi';
    setErrors(next);
    if (Object.keys(next).length) return;
    onSubmit({ ...form, title: form.title.trim(), body: form.body.trim() });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Buat thread baru"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="thread-form">
            Terbitkan thread
          </Button>
        </>
      }
    >
      <form id="thread-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Judul" value={form.title} onChange={set('title')} error={errors.title} autoFocus />
        <Select label="Kategori" value={form.category} onChange={set('category')}>
          {THREAD_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <Textarea label="Isi thread" value={form.body} onChange={set('body')} error={errors.body} rows={6} />
      </form>
    </Modal>
  );
}

export default function Forum() {
  const { threads, getMember, addThread, loading } = useApp();
  const { user, can } = useAuth();
  const navigate = useNavigate();

  const [category, setCategory] = useState('Semua');
  const [query, setQuery] = useState('');
  const [composing, setComposing] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads
      .filter(
        (t) =>
          (category === 'Semua' || t.category === category) &&
          (!q || t.title.toLowerCase().includes(q) || t.body.toLowerCase().includes(q)),
      )
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || lastActivity(b).localeCompare(lastActivity(a)));
  }, [threads, category, query]);

  const handleCreate = async (data) => {
    const id = await addThread(data);
    if (id) navigate(`/forum/${id}`);
  };

  return (
    <div>
      <PageHeader
        title="Forum diskusi"
        description="Tanya, pamerkan karya, atau sekadar ngobrol santai."
        actions={
          can('thread:create') && (
            <Button icon={Plus} onClick={() => setComposing(true)}>
              Thread baru
            </Button>
          )
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-lg border bg-surface p-1" role="tablist" aria-label="Filter kategori">
          {['Semua', ...THREAD_CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={cx(
                'whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                category === c ? 'bg-brand-600 text-white' : 'text-muted hover:text-ink',
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <SearchBar className="sm:w-72" value={query} onChange={setQuery} placeholder="Cari thread" />
      </div>

      {loading ? (
        <LoadingSkeleton variant="table" count={5} />
      ) : list.length === 0 ? (
        <div className="rounded-xl border bg-surface">
          <EmptyState
            icon={MessagesSquare}
            title="Belum ada thread yang cocok"
            description="Mulai diskusi pertama di kategori ini."
            action={can('thread:create') && <Button onClick={() => setComposing(true)}>Buat thread</Button>}
          />
        </div>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-surface">
          {list.map((t) => {
            const author = getMember(t.authorId);
            return (
              <li key={t.id}>
                <Link to={`/forum/${t.id}`} className="flex gap-4 px-4 py-4 transition-colors hover:bg-surface-2/70 sm:px-5">
                  <Avatar name={author?.name ?? '?'} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {t.pinned && <Pin size={14} className="text-accent" aria-label="Disematkan" />}
                      {t.locked && <Lock size={14} className="text-muted" aria-label="Dikunci" />}
                      <h2 className="font-medium text-ink">{t.title}</h2>
                    </div>
                    <p className="mt-1 line-clamp-1 text-sm text-muted">{t.body.replace(/\n+/g, ' ')}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted">
                      <Badge tone={CATEGORY_TONES[t.category] ?? 'neutral'}>{t.category}</Badge>
                      <span>{author?.name ?? 'Anggota terhapus'}</span>
                      <span>Aktif {timeAgo(lastActivity(t))}</span>
                    </div>
                  </div>
                  <div className="hidden shrink-0 items-center gap-4 text-sm text-muted sm:flex">
                    <span className="flex items-center gap-1.5" title="Balasan">
                      <MessageSquare size={15} aria-hidden="true" /> {t.replies.length}
                    </span>
                    <span className="flex items-center gap-1.5" title="Suka">
                      <Heart size={15} aria-hidden="true" /> {t.likes.length}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {composing && <ThreadFormModal onClose={() => setComposing(false)} onSubmit={handleCreate} />}
    </div>
  );
}
