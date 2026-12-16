import type { LucideIcon } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { StatusBadge } from '@/src/components/common';
import type { StatusVariant } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface QualityScoreCardProps {
  title: string;
  value: string | number;
  comparison: string;
  icon: LucideIcon;
  status: StatusVariant;
  statusLabel: string;
  sparklineData?: number[];
  sparklineColor?: string;
}

export function QualityScoreCard({
  title,
  value,
  comparison,
  icon: Icon,
  status,
  statusLabel,
  sparklineData,
  sparklineColor = 'var(--accent-primary)',
}: QualityScoreCardProps) {
  const chartPoints = sparklineData?.map((v, idx) => ({ idx, v }));

  return (
    <div className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-xs font-medium text-[var(--text-secondary)] truncate">
            {title}
          </span>
        </div>
        <StatusBadge status={status} label={statusLabel} />
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
            {value}
          </div>
          <div
            className={cn(
              'mt-1 text-xs font-mono tabular-nums truncate',
              status === 'critical'
                ? 'text-[var(--status-error)]'
                : status === 'warning'
                ? 'text-[var(--status-warning)]'
                : 'text-[var(--text-muted)]'
            )}
          >
            {comparison}
          </div>
        </div>

        {chartPoints && chartPoints.length > 1 && (
          <div className="h-10 w-20 shrink-0" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartPoints}>
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke={sparklineColor}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
