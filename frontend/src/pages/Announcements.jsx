import { useMemo, useState } from 'react';
import { Megaphone, Pin, PinOff, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingSkeleton from '../components/common/LoadingSkeleton.jsx';
import useCreateIntent from '../hooks/useCreateIntent';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Modal from '../components/ui/Modal.jsx';
import Input, { Checkbox, Select, Textarea } from '../components/ui/Input.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { focusFirstError, formatDateTime, timeAgo } from '../utils/helpers';

const CATEGORIES = {
  info: { label: 'Info', tone: 'info' },
  penting: { label: 'Penting', tone: 'danger' },
  event: { label: 'Event', tone: 'brand' },
};

function AnnouncementFormModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ title: '', body: '', category: 'info', pinned: false });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Judul wajib diisi';
    if (!form.body.trim()) next.body = 'Isi pengumuman wajib diisi';
    setErrors(next);
    if (Object.keys(next).length) return focusFirstError(e.currentTarget);
    setSaving(true);
    if (await onSubmit({ ...form, title: form.title.trim(), body: form.body.trim() })) onClose();
    else setSaving(false);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Buat pengumuman"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="announcement-form" disabled={saving}>
            {saving ? 'Menerbitkan…' : 'Terbitkan'}
          </Button>
        </>
      }
    >
      <form id="announcement-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Judul" value={form.title} onChange={set('title')} error={errors.title} autoFocus />
        <Textarea label="Isi pengumuman" value={form.body} onChange={set('body')} error={errors.body} rows={5} />
        <Select label="Kategori" value={form.category} onChange={set('category')}>
          {Object.entries(CATEGORIES).map(([key, c]) => (
            <option key={key} value={key}>
              {c.label}
            </option>
          ))}
        </Select>
        <Checkbox
          label="Sematkan di bagian atas"
          checked={form.pinned}
          onChange={(e) => setForm((f) => ({ ...f, pinned: e.target.checked }))}
        />
      </form>
    </Modal>
  );
}

export default function Announcements() {
  const { announcements, getMember, addAnnouncement, deleteAnnouncement, toggleAnnouncementPin, loading } = useApp();
  const { can } = useAuth();
  const [composing, setComposing] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const sorted = useMemo(
    () =>
      [...announcements].sort(
        (a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt),
      ),
    [announcements],
  );

  const canManage = can('announcement:manage');
  useCreateIntent(can('announcement:create'), () => setComposing(true));

  return (
    <div>
      <PageHeader
        title="Pengumuman"
        description="Kabar resmi dari pengurus komunitas."
        actions={
          can('announcement:create') && (
            <Button icon={Plus} onClick={() => setComposing(true)}>
              Buat pengumuman
            </Button>
          )
        }
      />

      {loading ? (
        <LoadingSkeleton variant="table" count={4} />
      ) : sorted.length === 0 ? (
        <div className="rounded-xl border bg-surface">
          <EmptyState
            icon={Megaphone}
            title="Belum ada pengumuman"
            description="Pengumuman dari admin dan moderator akan muncul di sini."
            action={can('announcement:create') && <Button onClick={() => setComposing(true)}>Buat pengumuman</Button>}
          />
        </div>
      ) : (
        <ul className="max-w-3xl space-y-4">
          {sorted.map((a) => {
            const author = getMember(a.authorId);
            const cat = CATEGORIES[a.category] ?? CATEGORIES.info;
            return (
              <li
                key={a.id}
                className={`rounded-xl border bg-surface p-5 ${a.pinned ? 'border-l-2 border-l-accent' : ''}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={cat.tone}>{cat.label}</Badge>
                  {a.pinned && (
                    <Badge tone="warning" icon={Pin}>
                      Disematkan
                    </Badge>
                  )}
                  {canManage && (
                    <div className="ml-auto flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={a.pinned ? 'Lepas sematan' : 'Sematkan pengumuman'}
                        onClick={() => toggleAnnouncementPin(a.id)}
                      >
                        {a.pinned ? <PinOff size={16} /> : <Pin size={16} />}
                      </Button>
                      <Button variant="ghost-danger" size="icon" aria-label="Hapus pengumuman" onClick={() => setDeleting(a)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-bold leading-snug text-ink">{a.title}</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{a.body}</p>

                <div className="mt-4 flex items-center gap-2.5 border-t pt-3">
                  <Avatar name={author?.name ?? '?'} size="sm" />
                  <p className="text-sm text-muted">
                    <span className="font-medium text-ink">{author?.name ?? 'Anggota terhapus'}</span> menulis{' '}
                    <time dateTime={a.createdAt} title={formatDateTime(a.createdAt)}>
                      {timeAgo(a.createdAt)}
                    </time>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {composing && (
        <AnnouncementFormModal onClose={() => setComposing(false)} onSubmit={addAnnouncement} />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleteAnnouncement(deleting.id)}
        title="Hapus pengumuman?"
        message={`"${deleting?.title ?? ''}" akan dihapus untuk semua anggota.`}
      />
    </div>
  );
}
