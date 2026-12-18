import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import DataTable from '../components/common/DataTable.jsx';
import Pagination from '../components/common/Pagination.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingSkeleton from '../components/common/LoadingSkeleton.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Modal from '../components/ui/Modal.jsx';
import Input, { Select } from '../components/ui/Input.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { ROLES, ROLE_KEYS } from '../utils/permissions';
import useCreateIntent from '../hooks/useCreateIntent';
import { focusFirstError, formatDate, isValidEmail } from '../utils/helpers';

const PAGE_SIZE = 8;

function MemberFormModal({ member, members, canSetRole, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: member?.name ?? '',
    email: member?.email ?? '',
    role: member?.role ?? 'member',
    status: member?.status ?? 'active',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Nama wajib diisi';
    if (!form.email.trim()) next.email = 'Email wajib diisi';
    else if (!isValidEmail(form.email.trim())) next.email = 'Format email belum benar';
    else if (members.some((m) => m.id !== member?.id && m.email.toLowerCase() === form.email.trim().toLowerCase()))
      next.email = 'Email ini sudah terdaftar';
    if (!member && form.password.length < 6) next.password = 'Kata sandi minimal 6 karakter';
    else if (member && form.password && form.password.length < 6) next.password = 'Kata sandi minimal 6 karakter';
    setErrors(next);
    if (Object.keys(next).length) return focusFirstError(e.currentTarget);
    const payload = { ...form, name: form.name.trim(), email: form.email.trim() };
    if (!payload.password) delete payload.password;
    setSaving(true);
    if (await onSubmit(payload)) onClose();
    else setSaving(false);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={member ? 'Ubah data anggota' : 'Tambah anggota'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="member-form" disabled={saving}>
            {saving ? 'Menyimpan…' : member ? 'Simpan perubahan' : 'Tambah anggota'}
          </Button>
        </>
      }
    >
      <form id="member-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input label="Nama lengkap" value={form.name} onChange={set('name')} error={errors.name} autoFocus />
        <Input label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} />
        {canSetRole && (
          <Input
            label={member ? 'Kata sandi baru' : 'Kata sandi'}
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
            error={errors.password}
            hint={member ? 'Kosongkan jika tidak ingin mengganti' : 'Minimal 6 karakter'}
          />
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {canSetRole && (
            <Select label="Peran" value={form.role} onChange={set('role')}>
              {ROLE_KEYS.map((r) => (
                <option key={r} value={r}>
                  {ROLES[r].label}
                </option>
              ))}
            </Select>
          )}
          <Select label="Status" value={form.status} onChange={set('status')}>
            <option value="active">Aktif</option>
            <option value="inactive">Tidak aktif</option>
          </Select>
        </div>
      </form>
    </Modal>
  );
}

export default function Members() {
  const { members, addMember, updateMember, deleteMember, loading } = useApp();
  const { user, can } = useAuth();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [formState, setFormState] = useState(null); // { member? }
  const [deleting, setDeleting] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter(
      (m) =>
        (!q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)) &&
        (roleFilter === 'all' || m.role === roleFilter) &&
        (statusFilter === 'all' || m.status === statusFilter),
    );
  }, [members, query, roleFilter, statusFilter]);

  const maxPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, maxPage);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const canEdit = can('member:edit');
  const canDelete = can('member:delete');
  useCreateIntent(can('member:create'), () => setFormState({}));

  const columns = [
    {
      key: 'name',
      header: 'Anggota',
      render: (m) => (
        <div className="flex items-center gap-3">
          <Avatar name={m.name} />
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">
              {m.name}
              {m.id === user.id && <span className="ml-2 text-xs font-normal text-muted">(kamu)</span>}
            </p>
            <p className="truncate text-muted">{m.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Peran', render: (m) => <Badge tone={ROLES[m.role].tone}>{ROLES[m.role].label}</Badge> },
    {
      key: 'status',
      header: 'Status',
      render: (m) => (
        <Badge tone={m.status === 'active' ? 'success' : 'neutral'}>{m.status === 'active' ? 'Aktif' : 'Tidak aktif'}</Badge>
      ),
    },
    { key: 'joinedAt', header: 'Bergabung', render: (m) => <span className="whitespace-nowrap text-muted">{formatDate(m.joinedAt)}</span> },
  ];

  if (canEdit || canDelete) {
    columns.push({
      key: 'actions',
      header: <span className="sr-only">Aksi</span>,
      className: 'text-right',
      render: (m) => (
        <div className="flex justify-end gap-1">
          {canEdit && (
            <Button variant="ghost" size="icon" aria-label={`Ubah ${m.name}`} onClick={() => setFormState({ member: m })}>
              <Pencil size={16} />
            </Button>
          )}
          {canDelete && m.id !== user.id && (
            <Button variant="ghost-danger" size="icon" aria-label={`Hapus ${m.name}`} onClick={() => setDeleting(m)}>
              <Trash2 size={16} />
            </Button>
          )}
        </div>
      ),
    });
  }

  const handleSubmit = (data) => {
    if (formState.member) return updateMember(formState.member.id, data);
    return addMember(data);
  };

  return (
    <div>
      <PageHeader
        title="Anggota"
        description="Kelola daftar anggota, peran, dan statusnya."
        actions={
          can('member:create') && (
            <Button icon={Plus} onClick={() => setFormState({})}>
              Tambah anggota
            </Button>
          )
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchBar
          className="flex-1"
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(1);
          }}
          placeholder="Cari nama atau email"
        />
        <Select
          aria-label="Filter peran"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="sm:w-44"
        >
          <option value="all">Semua peran</option>
          {ROLE_KEYS.map((r) => (
            <option key={r} value={r}>
              {ROLES[r].label}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="sm:w-44"
        >
          <option value="all">Semua status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Tidak aktif</option>
        </Select>
      </div>

      {loading ? (
        <LoadingSkeleton variant="table" count={8} />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border bg-surface">
          <EmptyState
            icon={Users}
            title="Tidak ada anggota yang cocok"
            description="Coba ubah kata kunci atau filter yang dipakai."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('');
                  setRoleFilter('all');
                  setStatusFilter('all');
                }}
              >
                Hapus semua filter
              </Button>
            }
          />
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          footer={<Pagination page={currentPage} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />}
        />
      )}

      {formState && (
        <MemberFormModal
          member={formState.member}
          members={members}
          canSetRole={can('role:manage')}
          onClose={() => setFormState(null)}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleteMember(deleting.id)}
        title="Hapus anggota?"
        message={`${deleting?.name ?? ''} akan dihapus beserta RSVP dan catatan absensinya. Tindakan ini tidak bisa dibatalkan.`}
      />
    </div>
  );
}
