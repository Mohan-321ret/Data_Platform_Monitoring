import { useMemo, useState } from 'react';
import { Download, Eye, History, ScrollText } from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  ReusableModal,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FilterOption,
  RecoveryAuditLogEntry,
  RecoveryHistoryEntry,
  RecoveryVerificationStatus,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface RecoveryHistoryProps {
  history: RecoveryHistoryEntry[];
  auditLog: RecoveryAuditLogEntry[];
  onExportReport: (entry: RecoveryHistoryEntry) => void;
}

const RESULT_VARIANT: Record<RecoveryHistoryEntry['result'], StatusVariant> = {
  'Recovery Successful': 'healthy',
  'Recovery Failed': 'critical',
  'Verification Failed': 'warning',
};

const VER_VARIANT: Record<RecoveryVerificationStatus, StatusVariant> = {
  Verified: 'healthy',
  'Partially Verified': 'warning',
  'Verification Failed': 'critical',
};

export function RecoveryHistory({
  history,
  auditLog,
  onExportReport,
}: RecoveryHistoryProps) {
  const [search, setSearch] = useState('');
  const [resultFilter, setResultFilter] = useState('all');
  const [detailEntry, setDetailEntry] = useState<RecoveryHistoryEntry | null>(
    null
  );

  const resultOptions: FilterOption[] = [
    { value: 'all', label: 'All Results', count: history.length },
    { value: 'Recovery Successful', label: 'Recovery Successful', count: history.filter((h) => h.result === 'Recovery Successful').length },
    { value: 'Recovery Failed', label: 'Recovery Failed', count: history.filter((h) => h.result === 'Recovery Failed').length },
    { value: 'Verification Failed', label: 'Verification Failed', count: history.filter((h) => h.result === 'Verification Failed').length },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((h) => {
      if (resultFilter !== 'all' && h.result !== resultFilter) return false;
      if (!q) return true;
      return (
        h.id.toLowerCase().includes(q) ||
        h.incidentId.toLowerCase().includes(q) ||
        h.action.toLowerCase().includes(q) ||
        h.approvedBy.toLowerCase().includes(q)
      );
    });
  }, [history, search, resultFilter]);

  const columns: TableColumn<RecoveryHistoryEntry>[] = [
    {
      key: 'id',
      header: 'Recovery ID',
      sortable: true,
      sortAccessor: (row) => row.id,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
          {row.id}
        </span>
      ),
    },
    {
      key: 'incidentId',
      header: 'Incident ID',
      sortable: true,
      sortAccessor: (row) => row.incidentId,
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-primary)]">
          {row.incidentId}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <span className="text-xs font-medium text-[var(--text-primary)]">
          {row.action}
        </span>
      ),
    },
    {
      key: 'requestedBy',
      header: 'Requested / Approved',
      render: (row) => (
        <div className="text-[11px]">
          <div className="text-[var(--text-secondary)]">Req: {row.requestedBy}</div>
          <div className="text-[var(--text-muted)]">Apr: {row.approvedBy}</div>
        </div>
      ),
    },
    {
      key: 'executionTime',
      header: 'Execution Time',
      sortable: true,
      sortAccessor: (row) => row.executionTime,
      render: (row) => (
        <div className="font-mono text-[11px]">
          <div className="text-[var(--text-primary)]">{row.executionTime}</div>
          <div className="text-[var(--text-muted)]">{row.durationFormatted}</div>
        </div>
      ),
    },
    {
      key: 'result',
      header: 'Result',
      render: (row) => (
        <StatusBadge status={RESULT_VARIANT[row.result]} label={row.result} />
      ),
    },
    {
      key: 'verificationStatus',
      header: 'Verification',
      render: (row) => (
        <StatusBadge
          status={VER_VARIANT[row.verificationStatus]}
          label={row.verificationStatus}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDetailEntry(row)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Details</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onExportReport(row)}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="rec-history-heading" className="space-y-6">
      <div className="space-y-4">
        <div>
          <h2
            id="rec-history-heading"
            className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
          >
            <History className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Recovery Execution History</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Searchable record of simulated recovery runs, approving engineers, durations, and verification outcomes.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search recovery ID, incident, or approver..."
              className="w-64"
            />
            <FilterDropdown
              label="Result"
              options={resultOptions}
              selectedValue={resultFilter}
              onSelect={setResultFilter}
            />
          </div>
          <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
            {filtered.length} records
          </span>
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(row) => row.id}
          emptyTitle="No recovery executions found"
          emptyDescription="Adjust filters or run a recovery simulation."
        />
      </div>

      {/* Audit Trail */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <ScrollText className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Controlled Self-Healing Audit Trail ({auditLog.length})</span>
        </h3>
        <div className="mt-3 divide-y divide-[var(--border-subtle)]">
          {auditLog.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="font-semibold text-[var(--accent-primary)]">
                    {entry.id}
                  </span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--text-secondary)]">{entry.category}</span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--text-primary)]">{entry.incidentId}</span>
                </div>
                <div className="text-[var(--text-primary)]">{entry.message}</div>
              </div>
              <div className="text-right font-mono text-[11px] text-[var(--text-muted)]">
                <div>{entry.actor}</div>
                <div>{entry.timestamp}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ReusableModal
        open={Boolean(detailEntry)}
        onOpenChange={(open) => {
          if (!open) setDetailEntry(null);
        }}
        title={detailEntry ? `${detailEntry.id} — Execution Logs` : 'Details'}
        description={
          detailEntry
            ? `${detailEntry.incidentId} · ${detailEntry.action}`
            : undefined
        }
        footer={<Button onClick={() => setDetailEntry(null)}>Close</Button>}
      >
        {detailEntry && (
          <div className="space-y-3 text-xs">
            <div className="rounded bg-[var(--bg-canvas)] p-3 font-mono text-[11px] text-[var(--text-secondary)] space-y-1">
              {detailEntry.logs.map((line, i) => (
                <div key={`${i}-${line}`}>{line}</div>
              ))}
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
