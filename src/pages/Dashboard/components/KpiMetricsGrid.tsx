import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  Workflow,
  XCircle,
} from 'lucide-react';
import { Card } from '@/src/components/ui/card';
import type { PlatformKpiMetric } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface KpiMetricsGridProps {
  metrics: PlatformKpiMetric[];
}

const KPI_ICON_MAP = {
  'total-pipelines': Workflow,
  'healthy-pipelines': CheckCircle2,
  'failed-pipelines': XCircle,
  'active-incidents': AlertTriangle,
  'quality-score': ShieldCheck,
  'infra-health': Cpu,
} as const;

const STATUS_ACCENT: Record<PlatformKpiMetric['status'], string> = {
  healthy: 'text-[var(--status-success)]',
  warning: 'text-[var(--status-warning)]',
  critical: 'text-[var(--status-error)]',
  info: 'text-[var(--accent-primary)]',
  neutral: 'text-[var(--text-secondary)]',
};

export function KpiMetricsGrid({ metrics }: KpiMetricsGridProps) {
  const navigate = useNavigate();

  return (
    <section aria-label="Key Platform Metrics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {metrics.map((metric) => {
          const Icon = KPI_ICON_MAP[metric.iconKey] ?? Activity;
          const TrendIcon =
            metric.trendDirection === 'up'
              ? ArrowUpRight
              : metric.trendDirection === 'down'
              ? ArrowDownRight
              : ArrowRight;

          const deltaColor =
            metric.status === 'critical'
              ? 'text-[var(--status-error)]'
              : metric.status === 'warning'
              ? 'text-[var(--status-warning)]'
              : metric.trendDirection === 'up'
              ? 'text-[var(--status-success)]'
              : 'text-[var(--text-muted)]';

          return (
            <button
              key={metric.id}
              type="button"
              onClick={() => navigate(metric.targetPath)}
              className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-lg cursor-pointer"
            >
              <Card className="h-full p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                    {metric.label}
                  </span>
                  <Icon
                    className={cn('h-4 w-4 shrink-0', STATUS_ACCENT[metric.status])}
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
                    {metric.value}
                  </span>
                </div>

                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  {metric.subtitle}
                </div>

                <div
                  className={cn(
                    'mt-2.5 flex items-center gap-1 border-t border-[var(--border-subtle)] pt-2 text-[11px] font-medium tabular-nums',
                    deltaColor
                  )}
                >
                  <TrendIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{metric.delta}</span>
                </div>
              </Card>
            </button>
          );
        })}
      </div>
    </section>
  );
}
