import { Cpu } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import type { WorkerMonitoringState } from '@/src/types';

interface WorkerMonitoringProps {
  workers: WorkerMonitoringState;
}

export function WorkerMonitoring({ workers }: WorkerMonitoringProps) {
  return (
    <section
      aria-labelledby="ri-worker-heading"
      className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 id="ri-worker-heading" className="text-sm font-semibold text-[var(--text-primary)]">
              Worker Pool &amp; Queue Monitoring
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {workers.activeWorkers}/{workers.totalWorkers} active • {workers.queueLength} queued tasks • {workers.avgTaskProcessingSec}s avg processing
            </p>
          </div>
        </div>
        <StatusBadge
          status={workers.failedWorkers > 0 ? 'warning' : 'healthy'}
          label={workers.failedWorkers > 0 ? `${workers.failedWorkers} Failed Worker` : 'All Pools Healthy'}
        />
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 text-xs">
        <div className="rounded border border-[var(--border-subtle)] p-2">
          <div className="text-[var(--text-muted)]">Total</div>
          <div className="font-mono text-base font-semibold text-[var(--text-primary)]">{workers.totalWorkers}</div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2">
          <div className="text-[var(--text-muted)]">Active</div>
          <div className="font-mono text-base font-semibold text-[var(--accent-primary)]">{workers.activeWorkers}</div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2">
          <div className="text-[var(--text-muted)]">Idle</div>
          <div className="font-mono text-base font-semibold text-[var(--status-success)]">{workers.idleWorkers}</div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2">
          <div className="text-[var(--text-muted)]">Failed</div>
          <div className="font-mono text-base font-semibold text-[var(--status-error)]">{workers.failedWorkers}</div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2">
          <div className="text-[var(--text-muted)]">Queue</div>
          <div className="font-mono text-base font-semibold text-[var(--status-warning)]">{workers.queueLength}</div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2">
          <div className="text-[var(--text-muted)]">Avg Task</div>
          <div className="font-mono text-base font-semibold text-[var(--text-primary)]">{workers.avgTaskProcessingSec}s</div>
        </div>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={workers.utilizationSeries} margin={{ top: 6, right: 10, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
            <XAxis dataKey="pool" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip valueSuffix=" workers" />} />
            <Bar dataKey="active" name="Active" stackId="w" fill="var(--accent-primary)" />
            <Bar dataKey="idle" name="Idle" stackId="w" fill="var(--status-success)" />
            <Bar dataKey="failed" name="Failed" stackId="w" fill="var(--status-error)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
