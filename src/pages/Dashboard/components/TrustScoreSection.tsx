import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, ShieldCheck } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Card, CardContent } from '@/src/components/ui/card';
import type { TrustScoreData } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface TrustScoreSectionProps {
  data: TrustScoreData;
}

export function TrustScoreSection({ data }: TrustScoreSectionProps) {
  const navigate = useNavigate();
  const delta = Math.round((data.overallScore - data.previousScore) * 10) / 10;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (data.overallScore / 100) * circumference;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left: Circular Progress Gauge & Primary Score */}
          <div className="flex flex-col items-center gap-6 sm:flex-row lg:col-span-5">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg
                className="h-36 w-36 -rotate-90"
                viewBox="0 0 140 140"
                aria-label={`Overall Data Trust Score ${data.overallScore} out of 100`}
              >
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeWidth="10"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={progressOffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
                  {data.overallScore.toFixed(1)}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  / 100
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>Overall Data Trust Score</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                <span className="font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                  {data.overallScore.toFixed(1)}%
                </span>
                <StatusBadge status={data.statusVariant} label={data.statusLabel} />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--text-secondary)] sm:justify-start">
                <span className="inline-flex items-center gap-1 font-mono font-medium tabular-nums text-[var(--status-success)]">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  {delta >= 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)} pts
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  vs prior period ({data.previousScore.toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>

          {/* Divider on desktop */}
          <div className="hidden lg:flex lg:col-span-1 lg:justify-center">
            <div className="h-28 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
          </div>

          {/* Right: 4 Clickable Breakdown Tracks */}
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:col-span-6">
            {data.breakdown.map((item) => {
              const itemDelta = Math.round((item.score - item.previousScore) * 10) / 10;
              const barColor =
                item.status === 'healthy'
                  ? 'bg-[var(--status-success)]'
                  : item.status === 'warning'
                  ? 'bg-[var(--status-warning)]'
                  : 'bg-[var(--accent-primary)]';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.targetPath)}
                  className="group flex flex-col gap-2 rounded-md p-2.5 text-left transition-colors hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                      <span>{item.label}</span>
                      <ChevronRight
                        className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                      {item.score}%
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                    <div
                      className={cn('h-full rounded-full transition-all duration-300', barColor)}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>Click to inspect module</span>
                    <span
                      className={cn(
                        'font-mono tabular-nums',
                        itemDelta >= 0
                          ? 'text-[var(--status-success)]'
                          : 'text-[var(--status-warning)]'
                      )}
                    >
                      {itemDelta >= 0 ? `+${itemDelta.toFixed(1)}%` : `${itemDelta.toFixed(1)}%`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
