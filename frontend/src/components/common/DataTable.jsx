import { cx } from '../../utils/helpers';

// columns: [{ key, header, render?(row), className?, cellClassName? }]
export default function DataTable({ columns, rows, rowKey = 'id', footer }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b bg-surface-2 text-left text-muted">
              {columns.map((col) => (
                <th key={col.key} scope="col" className={cx('whitespace-nowrap px-4 py-3 font-medium', col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => (
              <tr key={row[rowKey]} className="hover:bg-surface-2/60">
                {columns.map((col) => (
                  <td key={col.key} className={cx('px-4 py-3 align-middle', col.cellClassName ?? col.className)}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  );
}
