import type { ReactNode } from 'react';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  keyField: keyof T | ((row: T) => string | number);
  emptyMessage: string;
  onRowClick?: (row: T) => void;
  getRowClassName?: (row: T) => string;
}

export default function DataTable<T>({
  columns,
  rows,
  keyField,
  emptyMessage,
  onRowClick,
  getRowClassName,
}: DataTableProps<T>) {
  const getKey = (row: T) => {
    if (typeof keyField === 'function') {
      return keyField(row);
    }

    return String(row[keyField]);
  };

  if (rows.length === 0) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-stone-50 px-5 py-8 text-center text-sm text-stone-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-stone-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-stone-200">
          <thead className="bg-stone-50">
            <tr>
              {columns.map((column) => (
                <th
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-stone-500"
                  key={column.key}
                  scope="col"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((row) => (
              <tr
                className={[
                  'align-top transition',
                  onRowClick ? 'cursor-pointer hover:bg-stone-50' : '',
                  getRowClassName?.(row) ?? '',
                ].join(' ')}
                key={getKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((column) => (
                  <td className={['px-4 py-4 text-sm text-stone-700', column.className ?? ''].join(' ')} key={column.key}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
