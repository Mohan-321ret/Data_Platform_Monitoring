import { AlertTriangle, HardDrive, RotateCcw, TrendingUp } from 'lucide-react';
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
  DiskMetricsState,
  ResourceThresholdConfig,
  ResourceTimePoint,
  ServiceUsageItem,
} from '@/src/types';

interface DiskMonitoringProps {
  disk: DiskMetricsState;
  timeSeries: ResourceTimePoint[];
  services: ServiceUsageItem[];
  thresholds: ResourceThresholdConfig;
  onSimulateGrowth: () => Promise<void>;
  onResetSimulation: () => Promise<void>;
}

export function DiskMonitoring({
  disk,
  timeSeries,
  services,
  thresholds,
  onSimulateGrowth,
  onResetSimulation,
}: DiskMonitoringProps) {
  const health = evaluateResourceHealth(disk.utilizationPct, thresholds);

  return (
    <section
      aria-labelledby="ri-disk-heading"
      className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
            <HardDrive className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 id="ri-disk-heading" className="text-sm font-semibold text-[var(--text-primary)]">
              Disk &amp; Storage Monitoring
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {disk.usedGb} GB / {disk.totalGb} GB used • Read {disk.readThroughputMb} MB/s • Write {disk.writeThroughputMb} MB/s
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status={health === 'Critical' ? 'critical' : health === 'Warning' ? 'warning' : 'healthy'}
            label={`${health} (${disk.utilizationPct}%)`}
          />
          <Button variant="outline" size="sm" onClick={() => void onSimulateGrowth()}>
            <TrendingUp className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
            <span>Simulate Storage Growth</span>
          </Button>
          {disk.growthSimulated && (
            <Button variant="ghost" size="sm" onClick={() => void onResetSimulation()}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </div>

      {disk.utilizationPct >= thresholds.warningPct && (
        <div className="flex items-center gap-2 rounded-md border border-[var(--status-warning)]/40 bg-[var(--status-warning-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
          <span>
            Disk storage utilization ({disk.utilizationPct}%) exceeded threshold. Consider compacting Bronze/Silver Parquet staging partitions.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="h-48">
          <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Storage Utilization Trend (%)
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeries} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[40, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip content={<ChartTooltip valueSuffix="%" />} />
              <Area type="monotone" dataKey="diskPct" name="Disk %" stroke="var(--accent-primary)" fill="var(--accent-primary)" fillOpacity={0.18} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="h-48">
          <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Read / Write Throughput (MB/s)
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeSeries} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip valueSuffix=" MB/s" />} />
              <Bar dataKey="diskReadMb" name="Read" fill="var(--status-success)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="diskWriteMb" name="Write" fill="var(--status-warning)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="h-48">
          <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Storage Consumption by Service (GB)
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={services} layout="vertical" margin={{ top: 6, right: 12, left: 20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
              <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="service" width={92} tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip valueSuffix=" GB" />} />
              <Bar dataKey="storageGb" name="Storage" fill="var(--accent-primary)" radius={[0, 3, 3, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
