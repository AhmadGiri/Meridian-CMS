import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Lock, LockOpen, MessagesSquare, Pin, PinOff, Send, Trash2 } from 'lucide-react';
import EmptyState from '../components/common/EmptyState.jsx';
import Button, { buttonClass } from '../components/ui/Button.jsx';
import LoadingSkeleton from '../components/common/LoadingSkeleton.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { Textarea } from '../components/ui/Input.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { CATEGORY_TONES } from './Forum.jsx';
import { cx, focusFirstError, formatDateTime, timeAgo } from '../utils/helpers';

export default function ThreadDetail() {
  const { threadId } = useParams();
  const navigate = useNavigate();
  const { threads, getMember, addReply, toggleLike, toggleThreadFlag, deleteThread, loading } = useApp();
  const { user, can } = useAuth();

  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [sending, setSending] = useState(false);

  const thread = threads.find((t) => t.id === threadId);

  if (loading) return <LoadingSkeleton variant="table" count={3} />;

  if (!thread) {
    return (
      <div className="rounded-xl border bg-surface">
        <EmptyState
          icon={MessagesSquare}
          title="Thread tidak ditemukan"
          description="Thread ini mungkin sudah dihapus."
          action={
            <Link to="/forum" className={buttonClass({ variant: 'secondary' })}>
              Kembali ke forum
            </Link>
          }
        />
      </div>
    );
  }

  const author = getMember(thread.authorId);
  const liked = thread.likes.includes(user.id);
  const moderator = can('thread:moderate');
  const canDelete = moderator || thread.authorId === user.id;
  const canReply = can('thread:create') && !thread.locked;

  const submitReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) {
      setError('Tulis balasanmu dulu');
      focusFirstError(e.currentTarget);
      return;
    }
    setError('');
    setSending(true);
    if (await addReply(thread.id, user.id, reply.trim())) setReply('');
    setSending(false);
  };

  return (
    <div className="max-w-3xl">
      <Link to="/forum" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-link hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Kembali ke forum
      </Link>

      <article className="rounded-xl border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={CATEGORY_TONES[thread.category] ?? 'neutral'}>{thread.category}</Badge>
          {thread.pinned && (
            <Badge tone="warning" icon={Pin}>
              Disematkan
            </Badge>
          )}
          {thread.locked && (
            <Badge tone="neutral" icon={Lock}>
              Dikunci
            </Badge>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-bold leading-snug text-ink">{thread.title}</h1>

        <div className="mt-3 flex items-center gap-2.5">
          <Avatar name={author?.name ?? '?'} size="sm" />
          <p className="text-sm text-muted">
            <span className="font-medium text-ink">{author?.name ?? 'Anggota terhapus'}</span>,{' '}
            <time dateTime={thread.createdAt}>{formatDateTime(thread.createdAt)}</time>
          </p>
        </div>

        <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-ink">{thread.body}</p>

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t pt-4">
          <button
            type="button"
            aria-pressed={liked}
            onClick={() => toggleLike(thread.id, user.id)}
            className={cx(
              'flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors',
              liked ? 'border-danger/40 bg-danger-soft text-danger' : 'text-muted hover:bg-tint hover:text-ink',
            )}
          >
            <Heart size={16} className={liked ? 'fill-current' : ''} aria-hidden="true" />
            {thread.likes.length} suka
          </button>

          <div className="ml-auto flex flex-wrap gap-1.5">
            {moderator && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={thread.pinned ? PinOff : Pin}
                  onClick={() => toggleThreadFlag(thread.id, 'pinned')}
                >
                  {thread.pinned ? 'Lepas sematan' : 'Sematkan'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={thread.locked ? LockOpen : Lock}
                  onClick={() => toggleThreadFlag(thread.id, 'locked')}
                >
                  {thread.locked ? 'Buka kunci' : 'Kunci'}
                </Button>
              </>
            )}
            {canDelete && (
              <Button variant="secondary" size="sm" icon={Trash2} onClick={() => setConfirmDelete(true)}>
                Hapus
              </Button>
            )}
          </div>
        </div>
      </article>

      <section className="mt-8" aria-labelledby="replies-heading">
        <h2 id="replies-heading" className="mb-4 text-lg font-bold text-ink">
          {thread.replies.length} balasan
        </h2>

        {thread.replies.length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted">
            Belum ada balasan. Jadilah yang pertama menanggapi.
          </p>
        ) : (
          <ul className="space-y-3">
            {thread.replies.map((r) => {
              const replyAuthor = getMember(r.authorId);
              return (
                <li key={r.id} className="flex gap-3 rounded-xl border bg-surface p-4">
                  <Avatar name={replyAuthor?.name ?? '?'} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium text-ink">{replyAuthor?.name ?? 'Anggota terhapus'}</span>
                      <span className="ml-2 text-muted">{timeAgo(r.createdAt)}</span>
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">{r.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-6">
          {canReply ? (
            <form onSubmit={submitReply} className="space-y-3" noValidate>
              <Textarea
                label="Tulis balasan"
                value={reply}
                onChange={(e) => {
                  setReply(e.target.value);
                  if (error) setError('');
                }}
                error={error}
                rows={3}
                placeholder="Bagikan pendapat atau jawabanmu"
              />
              <div className="flex justify-end">
                <Button type="submit" icon={Send} disabled={sending}>
                  {sending ? 'Mengirim…' : 'Kirim balasan'}
                </Button>
              </div>
            </form>
          ) : (
            thread.locked && (
              <p className="flex items-center justify-center gap-2 rounded-xl bg-surface-2 px-4 py-4 text-sm text-muted">
                <Lock size={15} aria-hidden="true" /> Thread ini dikunci, balasan baru tidak bisa ditambahkan.
              </p>
            )
          )}
        </div>
      </section>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteThread(thread.id);
          navigate('/forum', { replace: true });
        }}
        title="Hapus thread?"
        message="Thread beserta semua balasannya akan dihapus permanen."
      />
    </div>
  );
}
