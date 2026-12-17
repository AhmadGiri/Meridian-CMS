import { Check, Minus, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';
import DataTable from '../components/common/DataTable.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Badge from '../components/ui/Badge.jsx';
import { Select } from '../components/ui/Input.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../hooks/useAuth';
import { PERMISSIONS, ROLES, ROLE_KEYS } from '../utils/permissions';

export default function Roles() {
  const { members, updateMember } = useApp();
  const { user, can } = useAuth();
  const canManage = can('role:manage');

  const counts = ROLE_KEYS.reduce((acc, r) => ({ ...acc, [r]: members.filter((m) => m.role === r).length }), {});

  const columns = [
    {
      key: 'name',
      header: 'Anggota',
      render: (m) => (
        <div className="flex items-center gap-3">
          <Avatar name={m.name} size="sm" />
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
    {
      key: 'role',
      header: 'Peran',
      className: 'w-56',
      render: (m) => (
        <Select
          aria-label={`Peran ${m.name}`}
          value={m.role}
          disabled={!canManage || m.id === user.id}
          title={m.id === user.id ? 'Kamu tidak bisa mengubah peranmu sendiri' : undefined}
          onChange={(e) =>
            updateMember(m.id, { role: e.target.value }, `Peran ${m.name} diubah menjadi ${ROLES[e.target.value].label}`)
          }
        >
          {ROLE_KEYS.map((r) => (
            <option key={r} value={r}>
              {ROLES[r].label}
            </option>
          ))}
        </Select>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader title="Peran & akses" description="Atur siapa yang boleh melakukan apa di komunitas." />

      <div className="grid gap-4 md:grid-cols-3">
        {ROLE_KEYS.map((r) => (
          <div key={r} className="rounded-xl border bg-surface p-5">
            <div className="flex items-center justify-between">
              <Badge tone={ROLES[r].tone} icon={ShieldCheck}>
                {ROLES[r].label}
              </Badge>
              <p className="font-display text-2xl font-semibold text-ink">{counts[r]}</p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">{ROLES[r].description}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-ink">Matriks hak akses</h2>
        <div className="overflow-hidden rounded-xl border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b bg-surface-2 text-left text-muted">
                  <th scope="col" className="px-4 py-3 font-medium">
                    Aksi
                  </th>
                  {ROLE_KEYS.map((r) => (
                    <th key={r} scope="col" className="px-4 py-3 text-center font-medium">
                      {ROLES[r].label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {Object.entries(PERMISSIONS).map(([key, perm]) => (
                  <tr key={key}>
                    <td className="px-4 py-3 text-ink">{perm.label}</td>
                    {ROLE_KEYS.map((r) => (
                      <td key={r} className="px-4 py-3 text-center">
                        {perm.roles.includes(r) ? (
                          <Check size={18} className="mx-auto text-emerald-600 dark:text-emerald-400" aria-label="Diizinkan" />
                        ) : (
                          <Minus size={18} className="mx-auto text-muted/50" aria-label="Tidak diizinkan" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold text-ink">Atur peran anggota</h2>
        <p className="mb-3 text-sm text-muted">Perubahan langsung berlaku di sesi anggota yang bersangkutan.</p>
        <DataTable columns={columns} rows={members} />
      </section>
    </div>
  );
}
