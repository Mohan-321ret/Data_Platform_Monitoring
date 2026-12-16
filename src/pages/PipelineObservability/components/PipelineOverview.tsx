import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { StatusBadge } from '@/src/components/common';
import type { ObservabilityOverviewMetrics, StatusVariant } from '@/src/types';

interface PipelineOverviewProps {
  metrics: ObservabilityOverviewMetrics;
}

interface KpiDef {
  title: string;
  value: string | number;
  delta: string;
  icon: typeof Activity;
  status: StatusVariant;
  statusLabel: string;
  sparkline: number[];
  color: string;
}

export function PipelineOverview({ metrics }: PipelineOverviewProps) {
  const cards: KpiDef[] = [
    {
      title: 'Total Pipelines',
      value: metrics.totalPipelines,
      delta: metrics.deltas.total,
      icon: Layers,
      status: 'info',
      statusLabel: 'Registered',
      sparkline: [120, 122, 123, 125, 126, 127, 128],
      color: 'var(--accent-primary)',
    },
    {
      title: 'Running Pipelines',
      value: metrics.runningPipelines,
      delta: metrics.deltas.running,
      icon: Activity,
      status: 'info',
      statusLabel: 'Executing',
      sparkline: [12, 15, 19, 14, 17, 16, 18],
      color: 'var(--accent-primary)',
    },
    {
      title: 'Successful Pipelines Today',
      value: metrics.successfulToday,
      delta: metrics.deltas.successful,
      icon: CheckCircle2,
      status: 'healthy',
      statusLabel: 'Completed',
      sparkline: [94, 98, 102, 105, 108, 110, 112],
      color: 'var(--status-success)',
    },
    {
      title: 'Failed Pipelines Today',
      value: String(metrics.failedToday).padStart(2, '0'),
      delta: metrics.deltas.failed,
      icon: XCircle,
      status: metrics.failedToday > 5 ? 'critical' : 'warning',
      statusLabel: 'Attention',
      sparkline: [5, 6, 4, 7, 6, 8, 8],
      color: 'var(--status-error)',
    },
    {
      title: 'Average Execution Time',
      value: `${metrics.avgExecutionMinutes.toFixed(1)} min`,
      delta: metrics.deltas.avgDuration,
      icon: Clock,
      status: 'healthy',
      statusLabel: 'Within SLA',
      sparkline: [4.2, 4.4, 4.3, 4.7, 5.1, 4.9, 4.8],
      color: 'var(--accent-primary)',
    },
    {
      title: 'Pipeline Success Rate',
      value: `${metrics.successRatePct.toFixed(1)}%`,
      delta: metrics.deltas.successRate,
      icon: TrendingUp,
      status: metrics.successRatePct >= 94 ? 'healthy' : 'warning',
      statusLabel: 'SLA >= 94%',
      sparkline: [94.8, 94.6, 95.1, 94.5, 93.9, 94.0, 94.2],
      color: 'var(--status-success)',
    },
    {
      title: 'Active Pipeline Alerts',
      value: String(metrics.activeAlertsCount).padStart(2, '0'),
      delta: metrics.deltas.alerts,
      icon: AlertTriangle,
      status: metrics.activeAlertsCount > 0 ? 'warning' : 'healthy',
      statusLabel: metrics.activeAlertsCount > 0 ? 'Open' : 'Clear',
      sparkline: [7, 6, 6, 5, 6, 5, metrics.activeAlertsCount],
      color: 'var(--status-warning)',
    },
  ];

  return (
    <section aria-labelledby="po-overview-heading" className="space-y-4">
      <div>
        <h2
          id="po-overview-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Pipeline Observability Overview
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Operational execution health, SLA duration compliance, and active pipeline alert posture.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const pts = card.sparkline.map((v, i) => ({ i, v }));
          return (
            <div
              key={card.title}
              className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-medium text-[var(--text-secondary)] truncate">
                    {card.title}
                  </span>
                </div>
                <StatusBadge status={card.status} label={card.statusLabel} />
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
                    {card.value}
                  </div>
                  <div className="mt-1 truncate font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {card.delta}
                  </div>
                </div>
                <div className="h-10 w-20 shrink-0" aria-hidden="true">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={pts}>
                      <Line
                        type="monotone"
                        dataKey="v"
                        stroke={card.color}
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
