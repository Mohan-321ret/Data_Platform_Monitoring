import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { LoadingState } from './LoadingState';
import type { SortDirection, TableColumn } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyTitle = 'No records available',
  emptyDescription = 'Matching records will appear here once telemetry is ingested.',
  onRowClick,
  className,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortAccessor) return data;
    const accessor = col.sortAccessor;
    return [...data].sort((a, b) => {
      const valA = accessor(a);
      const valB = accessor(b);
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, columns, sortKey, sortDirection]);

  const handleSort = (column: TableColumn<T>) => {
    if (!column.sortable || !column.sortAccessor) return;
    if (sortKey === column.key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(column.key);
      setSortDirection('asc');
    }
  };

  if (loading) {
    return <LoadingState variant="table" rows={5} className={className} />;
  }

  if (data.length === 0) {
    return (
      <div
        className={cn(
          'rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]',
          className
        )}
      >
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]',
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
              {columns.map((column) => {
                const isSorted = sortKey === column.key;
                const alignClass =
                  column.align === 'right'
                    ? 'text-right'
                    : column.align === 'center'
                    ? 'text-center'
                    : 'text-left';

                return (
                  <th
                    key={column.key}
                    scope="col"
                    style={column.width ? { width: column.width } : undefined}
                    className={cn(
                      'px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap',
                      alignClass
                    )}
                  >
                    {column.sortable && column.sortAccessor ? (
                      <button
                        type="button"
                        onClick={() => handleSort(column)}
                        className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                      >
                        <span>{column.header}</span>
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {sortedData.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'transition-colors hover:bg-[var(--bg-hover)]/60',
                  onRowClick && 'cursor-pointer'
                )}
              >
                {columns.map((column) => {
                  const alignClass =
                    column.align === 'right'
                      ? 'text-right tabular-nums'
                      : column.align === 'center'
                      ? 'text-center'
                      : 'text-left';

                  return (
                    <td
                      key={column.key}
                      className={cn(
                        'px-4 py-3 text-sm text-[var(--text-primary)] align-middle',
                        alignClass
                      )}
                    >
                      {column.render(row)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
