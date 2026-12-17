import { Loader2 } from 'lucide-react';
import { ReactNode } from 'react';

export interface Column<T> {
  heading: string;
  render: (row: T) => ReactNode;
  /** Numbers line up on the right. */
  right?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  empty: string;
  /** Totals under the rows. */
  footer?: ReactNode;
  /** Tick boxes, when rows can be picked. */
  selected?: string[];
  onSelect?: (keys: string[]) => void;
}

/** One table style for both portals. On a small screen the table scrolls sideways inside its card. */
export default function DataTable<T>({ columns, rows, rowKey, loading, error, onRetry, empty, footer, selected, onSelect }: DataTableProps<T>) {
  const keys = rows.map(rowKey);
  const allPicked = keys.length > 0 && keys.every((key) => selected?.includes(key));

  if (error) {
    return (
      <div className="card px-6 py-14 text-center">
        <p className="font-semibold text-ink-1000">{error}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="panel-btn panel-btn-outline mt-4">
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="card relative overflow-hidden" aria-busy={loading}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink-200 bg-ink-100 text-xs font-semibold text-ink-600">
            <tr>
              {onSelect && (
                <th className="w-10 py-3 pl-4">
                  <input
                    type="checkbox"
                    aria-label="Select every row on this page"
                    checked={allPicked}
                    onChange={() => onSelect(allPicked ? [] : keys)}
                    className="h-4 w-4 accent-brand"
                  />
                </th>
              )}
              {columns.map(({ heading, right }) => (
                <th key={heading} className={`whitespace-nowrap px-4 py-3 ${right ? 'text-right' : ''}`}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={`divide-y divide-ink-200 ${loading && rows.length > 0 ? 'opacity-50' : ''}`}>
            {rows.map((row) => {
              const key = rowKey(row);
              return (
                <tr key={key} className="align-top hover:bg-ink-50">
                  {onSelect && (
                    <td className="py-3.5 pl-4">
                      <input
                        type="checkbox"
                        aria-label="Select this row"
                        checked={Boolean(selected?.includes(key))}
                        onChange={(event) =>
                          onSelect(event.target.checked ? [...(selected || []), key] : (selected || []).filter((other) => other !== key))
                        }
                        className="h-4 w-4 accent-brand"
                      />
                    </td>
                  )}
                  {columns.map(({ heading, render, right, className = '' }) => (
                    <td key={heading} className={`px-4 py-3.5 text-ink-700 ${right ? 'text-right tabular-nums' : ''} ${className}`}>
                      {render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
          {footer && rows.length > 0 && <tfoot className="border-t border-ink-200 bg-ink-100 font-semibold text-ink-1000">{footer}</tfoot>}
        </table>
      </div>
      {rows.length === 0 && (
        <div className="px-6 py-14 text-center text-ink-600">
          {loading ? <Loader2 aria-label="Loading" className="mx-auto h-7 w-7 animate-spin text-brand" /> : empty}
        </div>
      )}
    </div>
  );
}
