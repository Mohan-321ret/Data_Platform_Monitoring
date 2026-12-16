import { ArrowDownRight, ArrowRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { Card } from '@/src/components/ui/card';
import type { StatTrend } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: StatTrend;
  className?: string;
}

export function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  trend,
  className,
}: StatCardProps) {
  const TrendIcon =
    trend?.direction === 'up'
      ? ArrowUpRight
      : trend?.direction === 'down'
      ? ArrowDownRight
      : ArrowRight;

  const trendColor =
    trend?.direction === 'up'
      ? 'text-[var(--status-success)]'
      : trend?.direction === 'down'
      ? 'text-[var(--status-error)]'
      : 'text-[var(--text-muted)]';

  return (
    <Card className={cn('p-5 transition-colors', className)}>
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
        {Icon && (
          <Icon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
        )}
      </div>
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs font-medium tabular-nums whitespace-nowrap',
              trendColor
            )}
          >
            <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {trend.value}
          </span>
        )}
      </div>
      {(subtitle || trend?.label) && (
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">
          {subtitle ?? trend?.label}
        </p>
      )}
    </Card>
  );
}
