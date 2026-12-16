import { AlertTriangle, Cpu, RotateCcw, Zap } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { evaluateResourceHealth } from '@/src/mock-data/resourceIntelligence';
import type {
  CpuMetricsState,
  ResourceThresholdConfig,
  ResourceTimePoint,
  ServiceUsageItem,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface CpuMonitoringProps {
  cpu: CpuMetricsState;
  timeSeries: ResourceTimePoint[];
  services: ServiceUsageItem[];
  thresholds: ResourceThresholdConfig;
  onSimulateSpike: () => Promise<void>;
  onResetSimulation: () => Promise<void>;
}

export function CpuMonitoring({
  cpu,
  timeSeries,
  services,
  thresholds,
  onSimulateSpike,
  onResetSimulation,
}: CpuMonitoringProps) {
  const health = evaluateResourceHealth(cpu.currentPct, thresholds);

  return (
    <section
      aria-labelledby="ri-cpu-heading"
      className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 id="ri-cpu-heading" className="text-sm font-semibold text-[var(--text-primary)]">
              CPU Utilization Monitoring
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {cpu.coreCount} vCPU cores • Warning at {thresholds.warningPct}% • Critical at {thresholds.criticalPct}%
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status={health === 'Critical' ? 'critical' : health === 'Warning' ? 'warning' : 'healthy'}
            label={`${health} (${cpu.currentPct}%)`}
          />
          <Button variant="outline" size="sm" onClick={() => void onSimulateSpike()}>
            <Zap className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
            <span>Simulate CPU Spike</span>
          </Button>
          {cpu.spikeActive && (
            <Button variant="ghost" size="sm" onClick={() => void onResetSimulation()}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </div>

      {cpu.currentPct >= thresholds.warningPct && (
        <div className="flex items-center gap-2 rounded-md border border-[var(--status-error)]/40 bg-[var(--status-error-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--status-error)]" aria-hidden="true" />
          <span>
            CPU utilization ({cpu.currentPct}%) crossed the configured{' '}
            {cpu.currentPct > thresholds.criticalPct ? 'critical' : 'warning'} threshold. Inspect Silver Transformation workload threads.
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Current CPU</div>
          <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {cpu.currentPct}%
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Average CPU</div>
          <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {cpu.averagePct}%
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Peak CPU</div>
          <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[var(--status-warning)]">
            {cpu.peakPct}%
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Core Count</div>
          <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {cpu.coreCount} vCPU
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="h-52 lg:col-span-7">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timeSeries} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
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
              <ReferenceLine
                y={thresholds.criticalPct}
                stroke="var(--status-error)"
                strokeDasharray="4 4"
              />
              <Line
                type="monotone"
                dataKey="cpuPct"
                name="CPU Utilization"
                stroke="var(--accent-primary)"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2.5 lg:col-span-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            CPU Utilization by Service
          </div>
          {services.map((svc) => {
            const svcHealth = evaluateResourceHealth(svc.cpuPct, thresholds);
            return (
              <div key={svc.service} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-primary)]">{svc.service}</span>
                  <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                    {svc.cpuPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      svcHealth === 'Critical'
                        ? 'bg-[var(--status-error)]'
                        : svcHealth === 'Warning'
                        ? 'bg-[var(--status-warning)]'
                        : 'bg-[var(--status-success)]'
                    )}
                    style={{ width: `${Math.min(100, svc.cpuPct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
