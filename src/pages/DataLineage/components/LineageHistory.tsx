import { useMemo, useState } from 'react';
import { Eye, GitCompare, History } from 'lucide-react';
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
  LineageHistoryEvent,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface LineageHistoryProps {
  events: LineageHistoryEvent[];
  onInspectNode?: (nodeId: string) => void;
}

const HISTORY_STATUS_VARIANT: Record<LineageHistoryEvent['status'], StatusVariant> = {
  Verified: 'healthy',
  'Pending Review': 'warning',
  Flagged: 'critical',
};

export function LineageHistory({ events, onInspectNode }: LineageHistoryProps) {
  const [search, setSearch] = useState('');
  const [changeTypeFilter, setChangeTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailEvent, setDetailEvent] = useState<LineageHistoryEvent | null>(null);
  const [compareEvent, setCompareEvent] = useState<LineageHistoryEvent | null>(null);

  const changeTypeOptions: FilterOption[] = useMemo(() => {
    const types = Array.from(new Set(events.map((e) => e.changeType)));
    return [
      { value: 'all', label: 'All Change Types', count: events.length },
      ...types.map((t) => ({
        value: t,
        label: t,
        count: events.filter((e) => e.changeType === t).length,
      })),
    ];
  }, [events]);

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All Statuses', count: events.length },
    { value: 'Verified', label: 'Verified', count: events.filter((e) => e.status === 'Verified').length },
    { value: 'Pending Review', label: 'Pending Review', count: events.filter((e) => e.status === 'Pending Review').length },
    { value: 'Flagged', label: 'Flagged', count: events.filter((e) => e.status === 'Flagged').length },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (changeTypeFilter !== 'all' && ev.changeType !== changeTypeFilter) return false;
      if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ev.id.toLowerCase().includes(q) ||
        ev.objectName.toLowerCase().includes(q) ||
        ev.changeType.toLowerCase().includes(q) ||
        ev.diffSummary.toLowerCase().includes(q)
      );
    });
  }, [events, search, changeTypeFilter, statusFilter]);

  const columns: TableColumn<LineageHistoryEvent>[] = [
    {
      key: 'id',
      header: 'Event ID',
      sortable: true,
      sortAccessor: (row) => row.id,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
          {row.id}
        </span>
      ),
    },
    {
      key: 'objectName',
      header: 'Object',
      sortable: true,
      sortAccessor: (row) => row.objectName,
      render: (row) => (
        <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
          {row.objectName}
        </span>
      ),
    },
    {
      key: 'changeType',
      header: 'Change Type',
      sortable: true,
      sortAccessor: (row) => row.changeType,
      render: (row) => (
        <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
          {row.changeType}
        </span>
      ),
    },
    {
      key: 'previousState',
      header: 'Previous State',
      render: (row) => (
        <span className="block max-w-[200px] truncate text-xs text-[var(--text-muted)]" title={row.previousState}>
          {row.previousState}
        </span>
      ),
    },
    {
      key: 'currentState',
      header: 'Current State',
      render: (row) => (
        <span className="block max-w-[200px] truncate text-xs text-[var(--text-primary)]" title={row.currentState}>
          {row.currentState}
        </span>
      ),
    },
    {
      key: 'changedAt',
      header: 'Changed At',
      sortable: true,
      sortAccessor: (row) => row.changedAt,
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {row.changedAt}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={HISTORY_STATUS_VARIANT[row.status]} label={row.status} />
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
            onClick={(e) => {
              e.stopPropagation();
              setDetailEvent(row);
            }}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Details</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setCompareEvent(row);
            }}
          >
            <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Compare</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="dl-history-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dl-history-heading"
            className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
          >
            <History className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Lineage History &amp; Change Tracking</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Audit structural edge updates, source migrations, transformation revisions, and retired dataset dependencies.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Filter by event ID, object, or diff..."
            className="w-64"
          />
          <FilterDropdown
            label="Change Type"
            options={changeTypeOptions}
            selectedValue={changeTypeFilter}
            onSelect={setChangeTypeFilter}
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={setStatusFilter}
          />
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {filtered.length} events
        </span>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.id}
        emptyTitle="No lineage change events match"
        emptyDescription="Adjust filters to view historical dependency changes."
      />

      {/* Event Details Modal */}
      <ReusableModal
        open={Boolean(detailEvent)}
        onOpenChange={(open) => {
          if (!open) setDetailEvent(null);
        }}
        title={detailEvent ? `${detailEvent.id} — ${detailEvent.objectName}` : 'Change Event'}
        description={detailEvent?.changeType}
        footer={
          <div className="flex items-center gap-2">
            {detailEvent?.nodeId && onInspectNode && (
              <Button
                variant="outline"
                onClick={() => {
                  const target = detailEvent.nodeId!;
                  setDetailEvent(null);
                  onInspectNode(target);
                }}
              >
                Locate in Lineage Graph
              </Button>
            )}
            <Button onClick={() => setDetailEvent(null)}>Close</Button>
          </div>
        }
      >
        {detailEvent && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2">
              <span className="text-[var(--text-muted)]">Review Status</span>
              <StatusBadge
                status={HISTORY_STATUS_VARIANT[detailEvent.status]}
                label={detailEvent.status}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
                <div className="text-[11px] text-[var(--text-muted)]">Changed By</div>
                <div className="mt-0.5 font-mono text-[var(--text-primary)]">
                  {detailEvent.changedBy}
                </div>
              </div>
              <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
                <div className="text-[11px] text-[var(--text-muted)]">Timestamp</div>
                <div className="mt-0.5 font-mono text-[var(--text-primary)]">
                  {detailEvent.changedAt}
                </div>
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] p-3">
              <div className="font-semibold text-[var(--text-primary)]">Change Summary</div>
              <p className="mt-1 text-[var(--text-secondary)]">{detailEvent.diffSummary}</p>
            </div>
          </div>
        )}
      </ReusableModal>

      {/* Compare Changes Modal */}
      <ReusableModal
        open={Boolean(compareEvent)}
        onOpenChange={(open) => {
          if (!open) setCompareEvent(null);
        }}
        title={compareEvent ? `Compare Lineage State — ${compareEvent.objectName}` : 'Compare Changes'}
        description={compareEvent ? `${compareEvent.id} • ${compareEvent.changeType}` : undefined}
        maxWidthClass="max-w-2xl"
        footer={<Button onClick={() => setCompareEvent(null)}>Close</Button>}
      >
        {compareEvent && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-400">
                  Previous State
                </div>
                <p className="mt-1.5 font-mono text-[var(--text-primary)]">
                  {compareEvent.previousState}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                  Current State
                </div>
                <p className="mt-1.5 font-mono text-[var(--text-primary)]">
                  {compareEvent.currentState}
                </p>
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
              <div className="font-semibold text-[var(--text-primary)]">Observed Impact Diff</div>
              <p className="mt-1 text-[var(--text-secondary)]">{compareEvent.diffSummary}</p>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
