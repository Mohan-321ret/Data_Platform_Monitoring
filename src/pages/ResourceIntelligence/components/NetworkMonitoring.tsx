import { Network, RotateCcw, Zap } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type { NetworkMetricsState, ResourceTimePoint } from '@/src/types';

interface NetworkMonitoringProps {
  network: NetworkMetricsState;
  timeSeries: ResourceTimePoint[];
  onSimulateSpike: () => Promise<void>;
  onResetSimulation: () => Promise<void>;
}

export function NetworkMonitoring({
  network,
  timeSeries,
  onSimulateSpike,
  onResetSimulation,
}: NetworkMonitoringProps) {
  return (
    <section
      aria-labelledby="ri-network-heading"
      className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
            <Network className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 id="ri-network-heading" className="text-sm font-semibold text-[var(--text-primary)]">
              Network Throughput &amp; Latency Monitoring
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              In {network.incomingMbps} Mbps • Out {network.outgoingMbps} Mbps • Loss {network.packetLossPct}% • Latency {network.latencyMs} ms
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status={network.spikeActive ? 'warning' : 'healthy'}
            label={network.spikeActive ? `Spike (${network.throughputMbps} Mbps)` : `${network.throughputMbps} Mbps`}
          />
          <Button variant="outline" size="sm" onClick={() => void onSimulateSpike()}>
            <Zap className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
            <span>Simulate Network Spike</span>
          </Button>
          {network.spikeActive && (
            <Button variant="ghost" size="sm" onClick={() => void onResetSimulation()}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-52">
          <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Incoming vs Outgoing Traffic (Mbps)
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeries} margin={{ top: 6, right: 10, left: -14, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip valueSuffix=" Mbps" />} />
              <Area type="monotone" dataKey="networkInMbps" name="Incoming" stroke="var(--accent-primary)" fill="var(--accent-primary)" fillOpacity={0.18} />
              <Area type="monotone" dataKey="networkOutMbps" name="Outgoing" stroke="var(--status-success)" fill="var(--status-success)" fillOpacity={0.12} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="h-52">
          <div className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
            Network Latency Trend (ms)
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timeSeries} margin={{ top: 6, right: 10, left: -14, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} unit="ms" />
              <Tooltip content={<ChartTooltip valueSuffix=" ms" />} />
              <Line type="monotone" dataKey="latencyMs" name="Latency" stroke="var(--status-warning)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
