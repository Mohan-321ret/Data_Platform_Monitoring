import { AlertTriangle, MemoryStick, RotateCcw, Zap } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { evaluateResourceHealth } from '@/src/mock-data/resourceIntelligence';
import type {
  MemoryMetricsState,
  ResourceThresholdConfig,
  ResourceTimePoint,
  ServiceUsageItem,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface MemoryMonitoringProps {
  memory: MemoryMetricsState;
  timeSeries: ResourceTimePoint[];
  services: ServiceUsageItem[];
  thresholds: ResourceThresholdConfig;
  onSimulatePressure: () => Promise<void>;
  onResetSimulation: () => Promise<void>;
}

export function MemoryMonitoring({
  memory,
  timeSeries,
  services,
  thresholds,
  onSimulatePressure,
  onResetSimulation,
}: MemoryMonitoringProps) {
  const health = evaluateResourceHealth(memory.utilizationPct, thresholds);

  return (
    <section
      aria-labelledby="ri-memory-heading"
      className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
            <MemoryStick className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 id="ri-memory-heading" className="text-sm font-semibold text-[var(--text-primary)]">
              Memory Utilization Monitoring
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {memory.usedGb.toFixed(1)} GB / {memory.totalGb} GB used • {memory.availableGb.toFixed(1)} GB available
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status={health === 'Critical' ? 'critical' : health === 'Warning' ? 'warning' : 'healthy'}
            label={`${health} (${memory.utilizationPct}%)`}
          />
          <Button variant="outline" size="sm" onClick={() => void onSimulatePressure()}>
            <Zap className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
            <span>Simulate Memory Pressure</span>
          </Button>
          {memory.pressureActive && (
            <Button variant="ghost" size="sm" onClick={() => void onResetSimulation()}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </div>

      {memory.offendingWorkload && (
        <div className="flex items-center gap-2 rounded-md border border-[var(--status-error)]/40 bg-[var(--status-error-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--status-error)]" aria-hidden="true" />
          <span>
            Memory pressure attributed to <span className="font-semibold">{memory.offendingWorkload}</span> (9.8 GB heap footprint).
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Total Memory</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
            {memory.totalGb} GB
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Used Memory</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
            {memory.usedGb.toFixed(1)} GB
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Available</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--status-success)]">
            {memory.availableGb.toFixed(1)} GB
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Utilization</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--status-warning)]">
            {memory.utilizationPct}%
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Peak Usage</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--status-error)]">
            {memory.peakGb.toFixed(1)} GB
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="h-52 lg:col-span-6">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeries} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
              <defs>
                <linearGradient id="riMemFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--status-warning)" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="var(--status-warning)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--border-subtle)' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                unit="%"
              />
              <Tooltip content={<ChartTooltip valueSuffix="%" />} />
              <Area
                type="monotone"
                dataKey="memoryPct"
                name="Memory %"
                stroke="var(--status-warning)"
                strokeWidth={2}
                fill="url(#riMemFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="h-52 lg:col-span-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={services} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis
                dataKey="service"
                tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                axisLine={{ stroke: 'var(--border-subtle)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                unit=" GB"
              />
              <Tooltip content={<ChartTooltip valueSuffix=" GB" />} />
              <Bar dataKey="memoryGb" name="Memory Footprint" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        {services.map((svc) => {
          const isHot = svc.memoryGb >= 6.5;
          return (
            <div
              key={svc.service}
              className={cn(
                'flex items-center justify-between rounded border px-3 py-2',
                isHot
                  ? 'border-[var(--status-error)]/40 bg-[var(--status-error-soft)]/40'
                  : 'border-[var(--border-subtle)]'
              )}
            >
              <span className="truncate text-[var(--text-primary)]">{svc.service}</span>
              <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                {svc.memoryGb.toFixed(1)} GB
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
