import { useState } from 'react';
import { Eye, Flame } from 'lucide-react';
import { DataTable, ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  PipelineResourceUsage,
  ResourceHealthState,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface PipelineResourceTableProps {
  items: PipelineResourceUsage[];
  onCorrelatePipeline?: (pipelineId: string) => void;
}

const STATUS_VARIANT: Record<ResourceHealthState, StatusVariant> = {
  Healthy: 'healthy',
  Warning: 'warning',
  Critical: 'critical',
};

export function PipelineResourceTable({
  items,
  onCorrelatePipeline,
}: PipelineResourceTableProps) {
  const [selected, setSelected] = useState<PipelineResourceUsage | null>(null);

  const columns: TableColumn<PipelineResourceUsage>[] = [
    {
      key: 'pipelineName',
      header: 'Pipeline',
      sortable: true,
      sortAccessor: (r) => r.pipelineName,
      render: (r) => (
        <div className="flex items-center gap-2">
          {r.status === 'Critical' && (
            <Flame className="h-3.5 w-3.5 shrink-0 text-[var(--status-error)]" aria-hidden="true" />
          )}
          <div>
            <div className="text-xs font-semibold text-[var(--text-primary)]">{r.pipelineName}</div>
            <div className="font-mono text-[11px] text-[var(--text-muted)]">{r.workerNode}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'cpuPct',
      header: 'CPU',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.cpuPct,
      render: (r) => (
        <span
          className={
            r.cpuPct > 85
              ? 'font-mono text-xs font-semibold text-[var(--status-error)]'
              : r.cpuPct >= 70
              ? 'font-mono text-xs font-semibold text-[var(--status-warning)]'
              : 'font-mono text-xs text-[var(--text-primary)]'
          }
        >
          {r.cpuPct}%
        </span>
      ),
    },
    {
      key: 'memoryGb',
      header: 'Memory',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.memoryGb,
      render: (r) => (
        <span className="font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">
          {r.memoryGb.toFixed(1)} GB
        </span>
      ),
    },
    {
      key: 'diskIoMbPerSec',
      header: 'Disk I/O',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.diskIoMbPerSec,
      render: (r) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {r.diskIoMbPerSec} MB/s
        </span>
      ),
    },
    {
      key: 'networkMbps',
      header: 'Network',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.networkMbps,
      render: (r) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {r.networkMbps} Mbps
        </span>
      ),
    },
    {
      key: 'executionDurationMin',
      header: 'Duration',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.executionDurationMin,
      render: (r) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {r.executionDurationMin.toFixed(1)}m
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (r) => r.status,
      render: (r) => (
        <StatusBadge status={STATUS_VARIANT[r.status]} label={r.status} />
      ),
    },
    {
      key: 'actions',
      header: 'Profile',
      align: 'right',
      render: (r) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setSelected(r);
          }}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inspect</span>
        </Button>
      ),
    },
  ];

  return (
    <section aria-labelledby="ri-pipeline-usage-heading" className="space-y-4">
      <div>
        <h2
          id="ri-pipeline-usage-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Resource Consumption by Pipeline
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Attribution of CPU, memory, disk I/O, and network load per active pipeline. Click any row to view its full resource profile.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={items}
        rowKey={(r) => r.pipelineId}
        onRowClick={setSelected}
      />

      <ReusableModal
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        title={selected ? `Resource Profile: ${selected.pipelineName}` : 'Resource Profile'}
        description={selected ? `Assigned node ${selected.workerNode}` : undefined}
        maxWidthClass="max-w-lg"
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <div>
              {selected && onCorrelatePipeline && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const id = selected.pipelineId;
                    setSelected(null);
                    onCorrelatePipeline(id);
                  }}
                >
                  Open Correlation View
                </Button>
              )}
            </div>
            <Button size="sm" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
        }
      >
        {selected && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">CPU Consumption</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                {selected.cpuPct}%
              </div>
            </div>
            <div className="rounded border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Memory Footprint</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                {selected.memoryGb.toFixed(1)} GB
              </div>
            </div>
            <div className="rounded border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Disk I/O Rate</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                {selected.diskIoMbPerSec} MB/s
              </div>
            </div>
            <div className="rounded border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Network Usage</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                {selected.networkMbps} Mbps
              </div>
            </div>
            <div className="rounded border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Execution Duration</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                {selected.executionDurationMin.toFixed(1)} min
              </div>
            </div>
            <div className="rounded border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Throughput</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                {selected.recordsPerMin.toLocaleString()} rec/m
              </div>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
