import { DataTable, StatusBadge } from '@/src/components/common';
import type { ColumnProfile, TableColumn } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface ColumnProfileTableProps {
  columns: ColumnProfile[];
  selectedColumnName: string;
  onSelectColumn: (column: ColumnProfile) => void;
}

export function ColumnProfileTable({
  columns,
  selectedColumnName,
  onSelectColumn,
}: ColumnProfileTableProps) {
  const tableColumns: TableColumn<ColumnProfile>[] = [
    {
      key: 'columnName',
      header: 'Column',
      sortable: true,
      sortAccessor: (c) => c.columnName,
      render: (c) => (
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'font-mono text-xs font-semibold',
              c.columnName === selectedColumnName
                ? 'text-[var(--accent-primary)]'
                : 'text-[var(--text-primary)]'
            )}
          >
            {c.columnName}
          </span>
          {c.columnName === selectedColumnName && (
            <StatusBadge status="info" label="Selected" />
          )}
        </div>
      ),
    },
    {
      key: 'dataType',
      header: 'Data Type',
      sortable: true,
      sortAccessor: (c) => c.dataType,
      render: (c) => (
        <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
          {c.dataType}
        </span>
      ),
    },
    {
      key: 'completenessPct',
      header: 'Completeness',
      align: 'right',
      sortable: true,
      sortAccessor: (c) => c.completenessPct,
      render: (c) => (
        <span
          className={cn(
            'font-mono text-xs font-semibold tabular-nums',
            c.completenessPct >= 99.5
              ? 'text-[var(--status-success)]'
              : c.completenessPct >= 95
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--status-warning)]'
          )}
        >
          {c.completenessPct.toFixed(2)}%
        </span>
      ),
    },
    {
      key: 'nullCount',
      header: 'Nulls',
      align: 'right',
      sortable: true,
      sortAccessor: (c) => c.nullCount,
      render: (c) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {c.nullCount.toLocaleString()} ({c.nullPercentage.toFixed(2)}%)
        </span>
      ),
    },
    {
      key: 'distinctCount',
      header: 'Distinct',
      align: 'right',
      sortable: true,
      sortAccessor: (c) => c.distinctCount,
      render: (c) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
          {c.distinctCount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'uniqueCount',
      header: 'Unique Values',
      align: 'right',
      sortable: true,
      sortAccessor: (c) => c.uniqueCount,
      render: (c) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {c.uniqueCount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'minValue',
      header: 'Min / Max / Avg',
      render: (c) => (
        <div className="font-mono text-[11px] text-[var(--text-secondary)]">
          <div>
            <span className="text-[var(--text-muted)]">Min:</span> {c.minValue}
          </div>
          <div>
            <span className="text-[var(--text-muted)]">Max:</span> {c.maxValue}
          </div>
          <div>
            <span className="text-[var(--text-muted)]">Avg:</span> {c.avgValue}
          </div>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={tableColumns}
      data={columns}
      rowKey={(c) => c.columnName}
      onRowClick={onSelectColumn}
      emptyTitle="No columns profiled"
    />
  );
}
