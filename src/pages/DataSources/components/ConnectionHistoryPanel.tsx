import { useMemo, useState } from 'react';
import {
  DataTable,
  FilterDropdown,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import type {
  ConnectionHistoryEntry,
  FilterOption,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface ConnectionHistoryPanelProps {
  history: ConnectionHistoryEntry[];
}

const RESULT_VARIANT: Record<ConnectionHistoryEntry['status'], StatusVariant> = {
  Success: 'healthy',
  Warning: 'warning',
  Error: 'critical',
};

export function ConnectionHistoryPanel({ history }: ConnectionHistoryPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [resultFilter, setResultFilter] = useState('all');

  const resultOptions = useMemo<FilterOption[]>(
    () => [
      { value: 'all', label: 'All Results', count: history.length },
      {
        value: 'Success',
        label: 'Success',
        count: history.filter((h) => h.status === 'Success').length,
      },
      {
        value: 'Warning',
        label: 'Warning',
        count: history.filter((h) => h.status === 'Warning').length,
      },
      {
        value: 'Error',
        label: 'Error',
        count: history.filter((h) => h.status === 'Error').length,
      },
    ],
    [history]
  );

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((entry) => {
      const matchesResult = resultFilter === 'all' || entry.status === resultFilter;
      const matchesQuery =
        !q ||
        entry.sourceName.toLowerCase().includes(q) ||
        entry.attemptLabel.toLowerCase().includes(q) ||
        (entry.errorMessage ?? '').toLowerCase().includes(q);
      return matchesResult && matchesQuery;
    });
  }, [history, searchQuery, resultFilter]);

  const columns: TableColumn<ConnectionHistoryEntry>[] = [
    {
      key: 'attempt',
      header: 'Connection Attempt',
      sortable: true,
      sortAccessor: (row) => row.attemptLabel,
      render: (row) => (
        <div>
          <div className="text-xs font-medium text-[var(--text-primary)]">
            {row.attemptLabel}
          </div>
          <div className="font-mono text-[11px] text-[var(--text-muted)]">{row.id}</div>
        </div>
      ),
    },
    {
      key: 'sourceName',
      header: 'Source Name',
      sortable: true,
      sortAccessor: (row) => row.sourceName,
      render: (row) => (
        <span className="text-xs font-medium text-[var(--text-primary)]">
          {row.sourceName}
        </span>
      ),
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      sortAccessor: (row) => row.timestamp,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
          {row.timestamp}
        </span>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.durationMs,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)] whitespace-nowrap">
          {row.durationMs} ms
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Result',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={RESULT_VARIANT[row.status]} label={row.status} />
      ),
    },
    {
      key: 'errorMessage',
      header: 'Error / Diagnostic Details',
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {row.errorMessage ?? 'Handshake completed cleanly'}
        </span>
      ),
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Source Connection History</CardTitle>
            <CardDescription>
              Chronological log of automated metadata probes, file verifications, and manual tests
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search source or error..."
              ariaLabel="Search connection history"
              className="w-full sm:w-56"
            />
            <FilterDropdown
              label="Result"
              options={resultOptions}
              selectedValue={resultFilter}
              onSelect={setResultFilter}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={filteredHistory}
          rowKey={(row) => row.id}
          emptyTitle="No connection history matches"
          emptyDescription="Adjust your filter or run a connection test on any source."
        />
      </CardContent>
    </Card>
  );
}
