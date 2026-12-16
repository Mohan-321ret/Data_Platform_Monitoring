import { useMemo, useState } from 'react';
import { GitCommitHorizontal } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import type { EvidenceCorrelationItem, StatusVariant } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface EvidenceCorrelationProps {
  evidence: EvidenceCorrelationItem[];
}

const RELEVANCE_VARIANT: Record<EvidenceCorrelationItem['relevance'], StatusVariant> = {
  Primary: 'critical',
  Supporting: 'warning',
  Contextual: 'info',
};

const CORRELATION_SERIES = [
  { time: '10:00', memoryPct: 58, expectedPct: 60, volumeIndex: 100 },
  { time: '10:02', memoryPct: 61, expectedPct: 60, volumeIndex: 135 },
  { time: '10:04', memoryPct: 68, expectedPct: 60, volumeIndex: 135 },
  { time: '10:06', memoryPct: 82, expectedPct: 60, volumeIndex: 135 },
  { time: '10:09', memoryPct: 88, expectedPct: 60, volumeIndex: 135 },
  { time: '10:12', memoryPct: 91, expectedPct: 60, volumeIndex: 135 },
];

export function EvidenceCorrelation({ evidence }: EvidenceCorrelationProps) {
  const [sourceFilter, setSourceFilter] = useState<string>('All');

  const sources = useMemo(() => {
    const uniq = Array.from(new Set(evidence.map((e) => e.sourceModule)));
    return ['All', ...uniq];
  }, [evidence]);

  const filtered = useMemo(
    () =>
      evidence.filter((e) =>
        sourceFilter === 'All' ? true : e.sourceModule === sourceFilter
      ),
    [evidence, sourceFilter]
  );

  return (
    <section aria-labelledby="rca-evidence-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3
            id="rca-evidence-heading"
            className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
          >
            <GitCommitHorizontal className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Cross-Module Evidence Correlation &amp; Unified Timeline</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Correlates pipeline duration, CPU/memory/disk usage, DB connections, volume growth, quality failures, schema drift, lineage, and ML alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          {sources.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={cn(
                'rounded px-2.5 py-1 font-medium transition-colors cursor-pointer',
                sourceFilter === src
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {src}
            </button>
          ))}
        </div>
      </div>

      {/* Signal Co-Movement Chart */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[var(--text-primary)]">
            Correlated Signal Trajectory (Observed Memory vs Expected Baseline &amp; Volume Index)
          </span>
          <span className="font-mono text-[11px] text-[var(--status-error)]">
            Divergence onset at 10:02–10:06
          </span>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={CORRELATION_SERIES}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-subtle)"
                vertical={false}
              />
              <XAxis
                dataKey="time"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--border-subtle)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="volumeIndex"
                name="Dataset Volume Index"
                stroke="var(--status-warning)"
                strokeWidth={1.75}
                fill="transparent"
              />
              <Area
                type="monotone"
                dataKey="memoryPct"
                name="Observed Memory %"
                stroke="var(--status-error)"
                strokeWidth={2}
                fill="var(--status-error)"
                fillOpacity={0.14}
              />
              <Area
                type="monotone"
                dataKey="expectedPct"
                name="Expected Memory %"
                stroke="var(--status-success)"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                fill="transparent"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Unified Timeline & Evidence Cards */}
      <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="grid grid-cols-1 gap-3 p-3.5 md:grid-cols-12 md:items-center"
          >
            <div className="md:col-span-2 font-mono">
              <div className="font-semibold text-[var(--accent-primary)]">
                {item.timestamp}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {item.relativeTime}
              </div>
            </div>

            <div className="md:col-span-4">
              <div className="font-semibold text-[var(--text-primary)]">
                {item.signalName}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {item.sourceModule}
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                {item.summary}
              </p>
            </div>

            <div className="md:col-span-4 grid grid-cols-3 gap-2 font-mono text-[11px]">
              <div>
                <div className="text-[var(--text-muted)]">Observed</div>
                <div className="font-semibold text-[var(--text-primary)]">
                  {item.observedMetric}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Expected</div>
                <div className="text-[var(--text-secondary)]">
                  {item.expectedMetric}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Deviation</div>
                <div className="text-[var(--status-warning)]">{item.deviation}</div>
              </div>
            </div>

            <div className="md:col-span-2 md:text-right">
              <StatusBadge
                status={RELEVANCE_VARIANT[item.relevance]}
                label={item.relevance}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
