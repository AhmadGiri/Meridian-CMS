import { cx } from '../../utils/helpers';

// columns: [{ key, header, render?(row), className?, cellClassName? }]
// Di bawah md, tiap baris tampil bertumpuk: kolom pertama jadi judul, sisanya pasangan label-nilai.
export default function DataTable({ columns, rows, rowKey = 'id', footer }) {
  const [primary, ...rest] = columns;
  const cell = (col, row) => (col.render ? col.render(row) : row[col.key]);

  return (
    <div className="overflow-hidden rounded-xl border bg-surface">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-surface-2 text-left text-muted">
              {columns.map((col) => (
                <th key={col.key} scope="col" className={cx('whitespace-nowrap px-4 py-3 font-semibold', col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => (
              <tr key={row[rowKey]} className="transition-colors hover:bg-surface-2">
                {columns.map((col) => (
                  <td key={col.key} className={cx('px-4 py-3 align-middle', col.cellClassName ?? col.className)}>
                    {cell(col, row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y md:hidden">
        {rows.map((row) => (
          <li key={row[rowKey]} className="space-y-3 p-4">
            {cell(primary, row)}
            <dl className="space-y-2 text-sm">
              {rest
                .filter((col) => col.key !== 'actions')
                .map((col) => (
                  <div key={col.key} className="flex items-center justify-between gap-4">
                    <dt className="text-muted">{col.header}</dt>
                    <dd className="min-w-0">{cell(col, row)}</dd>
                  </div>
                ))}
            </dl>
            {rest.filter((col) => col.key === 'actions').map((col) => (
              <div key={col.key}>{cell(col, row)}</div>
            ))}
          </li>
        ))}
      </ul>
      {footer}
    </div>
  );
}
