import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  Layers,
  Terminal,
} from 'lucide-react';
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
  MonitoredPipeline,
  ObservabilityPipelineStatus,
  PipelineLogEntry,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface PipelineExecutionTableProps {
  pipelines: MonitoredPipeline[];
  logs: PipelineLogEntry[];
  onInspectTasks: (pipeline: MonitoredPipeline) => void;
  onInspectLogs: (pipeline: MonitoredPipeline) => void;
}

const PAGE_SIZE = 6;

const STATUS_VARIANT: Record<ObservabilityPipelineStatus, StatusVariant> = {
  Success: 'healthy',
  Running: 'info',
  Failed: 'critical',
  Delayed: 'warning',
  Queued: 'neutral',
};

export function PipelineExecutionTable({
  pipelines,
  logs,
  onInspectTasks,
  onInspectLogs,
}: PipelineExecutionTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [layerFilter, setLayerFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedPipeline, setSelectedPipeline] =
    useState<MonitoredPipeline | null>(null);

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All Statuses', count: pipelines.length },
    { value: 'Running', label: 'Running', count: pipelines.filter((p) => p.status === 'Running').length },
    { value: 'Success', label: 'Success', count: pipelines.filter((p) => p.status === 'Success').length },
    { value: 'Failed', label: 'Failed', count: pipelines.filter((p) => p.status === 'Failed').length },
    { value: 'Delayed', label: 'Delayed', count: pipelines.filter((p) => p.status === 'Delayed').length },
    { value: 'Queued', label: 'Queued', count: pipelines.filter((p) => p.status === 'Queued').length },
  ];

  const layerOptions: FilterOption[] = [
    { value: 'all', label: 'All Layers', count: pipelines.length },
    { value: 'Bronze', label: 'Bronze', count: pipelines.filter((p) => p.targetLayer === 'Bronze').length },
    { value: 'Silver', label: 'Silver', count: pipelines.filter((p) => p.targetLayer === 'Silver').length },
    { value: 'Gold', label: 'Gold', count: pipelines.filter((p) => p.targetLayer === 'Gold').length },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pipelines.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (layerFilter !== 'all' && p.targetLayer !== layerFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.source.toLowerCase().includes(q) ||
        p.owner.toLowerCase().includes(q) ||
        p.latestExecutionId.toLowerCase().includes(q)
      );
    });
  }, [pipelines, search, statusFilter, layerFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const columns: TableColumn<MonitoredPipeline>[] = [
    {
      key: 'name',
      header: 'Pipeline Name',
      sortable: true,
      sortAccessor: (p) => p.name,
      render: (p) => (
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">{p.name}</div>
          <div className="font-mono text-[11px] text-[var(--text-muted)]">
            {p.latestExecutionId} • {p.owner}
          </div>
        </div>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (p) => (
        <span className="text-xs text-[var(--text-secondary)]">{p.source}</span>
      ),
    },
    {
      key: 'targetLayer',
      header: 'Target Layer',
      sortable: true,
      sortAccessor: (p) => p.targetLayer,
      render: (p) => (
        <span className="inline-flex items-center gap-1 rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
          <Layers className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>{p.targetLayer}</span>
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Current Status',
      sortable: true,
      sortAccessor: (p) => p.status,
      render: (p) => (
        <StatusBadge status={STATUS_VARIANT[p.status]} label={p.status} />
      ),
    },
    {
      key: 'startTime',
      header: 'Start Time',
      render: (p) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {p.startTime}
        </span>
      ),
    },
    {
      key: 'durationMinutes',
      header: 'Duration',
      align: 'right',
      sortable: true,
      sortAccessor: (p) => p.durationMinutes,
      render: (p) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
          {p.durationMinutes.toFixed(1)}m
        </span>
      ),
    },
    {
      key: 'recordsProcessed',
      header: 'Records',
      align: 'right',
      sortable: true,
      sortAccessor: (p) => p.recordsProcessed,
      render: (p) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {p.recordsProcessed.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'successRate',
      header: 'Success Rate',
      align: 'right',
      sortable: true,
      sortAccessor: (p) => p.successRate,
      render: (p) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
          {p.successRate.toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'resourceUsage',
      header: 'Resource Usage',
      render: (p) => (
        <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
          <Cpu className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>
            {p.cpuUsagePct}% / {p.memoryUsageGb.toFixed(1)} GB
          </span>
        </div>
      ),
    },
    {
      key: 'lastExecution',
      header: 'Last Execution',
      render: (p) => (
        <span className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
          {p.lastExecution}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (p) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button variant="ghost" size="sm" onClick={() => setSelectedPipeline(p)}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Monitor</span>
          </Button>
          <Button variant="ghost" size="icon" title="View Logs" aria-label={`Logs for ${p.name}`} onClick={() => onInspectLogs(p)}>
            <Terminal className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  const selectedLogs = selectedPipeline
    ? logs.filter((l) => l.pipelineId === selectedPipeline.id)
    : [];

  return (
    <section aria-labelledby="po-execution-table-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="po-execution-table-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Pipeline Execution Monitoring
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Live-style status across ingestion, curation, and Gold analytics pipelines. Click any row for task timeline, telemetry, and logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search pipeline, source, exec ID..."
            className="w-60"
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
          />
          <FilterDropdown
            label="Layer"
            options={layerOptions}
            selectedValue={layerFilter}
            onSelect={(v) => {
              setLayerFilter(v);
              setPage(1);
            }}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={paginatedRows}
        rowKey={(p) => p.id}
        onRowClick={setSelectedPipeline}
        emptyTitle="No pipelines match current filters"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
        <span className="font-mono tabular-nums">
          Showing {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} pipelines
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous</span>
          </Button>
          <span className="font-mono tabular-nums text-[var(--text-primary)]">
            Page {safePage} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Detailed Pipeline Monitoring Modal */}
      <ReusableModal
        open={Boolean(selectedPipeline)}
        onOpenChange={(open) => {
          if (!open) setSelectedPipeline(null);
        }}
        title={selectedPipeline ? `Pipeline Monitor: ${selectedPipeline.name}` : 'Pipeline Monitor'}
        description={
          selectedPipeline
            ? `${selectedPipeline.latestExecutionId} • ${selectedPipeline.targetLayer} Layer • Owner: ${selectedPipeline.owner}`
            : undefined
        }
        maxWidthClass="max-w-4xl"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {selectedPipeline && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const target = selectedPipeline;
                      setSelectedPipeline(null);
                      onInspectTasks(target);
                    }}
                  >
                    Open Task Timeline
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const target = selectedPipeline;
                      setSelectedPipeline(null);
                      onInspectLogs(target);
                    }}
                  >
                    Open Pipeline Logs
                  </Button>
                </>
              )}
            </div>
            <Button size="sm" onClick={() => setSelectedPipeline(null)}>
              Close
            </Button>
          </div>
        }
      >
        {selectedPipeline && (
          <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1 text-xs">
            {/* Metadata & Telemetry Grid */}
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3 sm:grid-cols-4">
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">Current Status</div>
                <div className="mt-1">
                  <StatusBadge
                    status={STATUS_VARIANT[selectedPipeline.status]}
                    label={selectedPipeline.status}
                  />
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">Records Processed</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                  {selectedPipeline.recordsProcessed.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">Duration &amp; Errors</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                  {selectedPipeline.durationMinutes.toFixed(1)}m •{' '}
                  <span
                    className={
                      selectedPipeline.errorCount > 0
                        ? 'text-[var(--status-error)]'
                        : 'text-[var(--status-success)]'
                    }
                  >
                    {selectedPipeline.errorCount} err
                  </span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">CPU / Memory</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                  {selectedPipeline.cpuUsagePct}% / {selectedPipeline.memoryUsageGb.toFixed(1)} GB
                </div>
              </div>
            </div>

            {/* Execution Task Timeline Summary */}
            <div className="rounded-lg border border-[var(--border-subtle)] p-3">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Execution Timeline &amp; Task Status ({selectedPipeline.tasks.length} tasks)
              </h4>
              <div className="divide-y divide-[var(--border-subtle)]">
                {selectedPipeline.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        #{task.order}
                      </span>
                      <span className="font-medium text-[var(--text-primary)]">
                        {task.taskName}
                      </span>
                      <StatusBadge
                        status={
                          task.status === 'Success'
                            ? 'healthy'
                            : task.status === 'Failed'
                            ? 'critical'
                            : task.status === 'Slow'
                            ? 'warning'
                            : task.status === 'Running'
                            ? 'info'
                            : 'neutral'
                        }
                        label={task.status}
                      />
                    </div>
                    <div className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                      {task.durationSec}s • {task.recordsRead.toLocaleString()} read •{' '}
                      {task.cpuPct}% CPU / {task.memoryGb} GB
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Logs & Previous Execution History */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-subtle)] p-3">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Recent Logs ({selectedLogs.length})
                </h4>
                {selectedLogs.length === 0 ? (
                  <p className="text-[var(--text-muted)]">
                    No recent log lines captured for this execution window.
                  </p>
                ) : (
                  <div className="space-y-2 font-mono text-[11px]">
                    {selectedLogs.slice(0, 4).map((log) => (
                      <div
                        key={log.id}
                        className="border-b border-[var(--border-subtle)] pb-1.5 last:border-b-0"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[var(--text-muted)]">{log.timestamp}</span>
                          <span
                            className={
                              log.level === 'ERROR'
                                ? 'font-semibold text-[var(--status-error)]'
                                : log.level === 'WARNING'
                                ? 'font-semibold text-[var(--status-warning)]'
                                : 'text-[var(--accent-primary)]'
                            }
                          >
                            {log.level}
                          </span>
                        </div>
                        <div className="text-[var(--text-primary)]">{log.message}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] p-3">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Previous Execution History
                </h4>
                <div className="divide-y divide-[var(--border-subtle)] font-mono text-[11px]">
                  {selectedPipeline.history.map((h) => (
                    <div
                      key={h.executionId}
                      className="flex items-center justify-between gap-2 py-1.5"
                    >
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">
                          {h.executionId}
                        </div>
                        <div className="text-[var(--text-muted)]">{h.startedAt}</div>
                      </div>
                      <div className="text-right">
                        <StatusBadge status={STATUS_VARIANT[h.status]} label={h.status} />
                        <div className="mt-0.5 text-[var(--text-secondary)]">
                          {h.durationMinutes.toFixed(1)}m • {h.recordsProcessed.toLocaleString()} rows
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
