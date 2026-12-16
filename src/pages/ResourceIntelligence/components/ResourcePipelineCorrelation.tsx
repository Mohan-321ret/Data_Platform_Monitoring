import { useEffect, useState } from 'react';
import { AlertTriangle, GitCommitHorizontal, Info, Layers } from 'lucide-react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, FilterDropdown, StatusBadge } from '@/src/components/common';
import type { FilterOption, PipelineResourceCorrelation } from '@/src/types';

interface ResourcePipelineCorrelationProps {
  correlations: PipelineResourceCorrelation[];
  selectedPipelineId?: string;
}

export function ResourcePipelineCorrelation({
  correlations,
  selectedPipelineId,
}: ResourcePipelineCorrelationProps) {
  const [activeId, setActiveId] = useState(
    selectedPipelineId && correlations.some((c) => c.pipelineId === selectedPipelineId)
      ? selectedPipelineId
      : correlations[0]?.pipelineId ?? 'PL-102'
  );

  useEffect(() => {
    if (
      selectedPipelineId &&
      correlations.some((c) => c.pipelineId === selectedPipelineId)
    ) {
      setActiveId(selectedPipelineId);
    }
  }, [selectedPipelineId, correlations]);

  const active =
    correlations.find((c) => c.pipelineId === activeId) ?? correlations[0];

  if (!active) return null;

  const options: FilterOption[] = correlations.map((c) => ({
    value: c.pipelineId,
    label: c.pipelineName,
  }));

  return (
    <section aria-labelledby="ri-correlation-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="ri-correlation-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Unified Resource &amp; Pipeline Correlation
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Correlate execution stage slowdowns and failure risk with CPU and memory spikes in a unified timeline.
          </p>
        </div>

        <FilterDropdown
          label="Pipeline"
          options={options}
          selectedValue={active.pipelineId}
          onSelect={setActiveId}
        />
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-4 text-xs">
        <div>
          <div className="text-[var(--text-muted)]">Execution Outcome</div>
          <div className="mt-1 font-semibold text-[var(--text-primary)]">
            {active.executionStatus}
          </div>
        </div>
        <div>
          <div className="text-[var(--text-muted)]">Duration Impact</div>
          <div className="mt-1 font-mono font-semibold text-[var(--status-warning)]">
            {active.durationDelta}
          </div>
        </div>
        <div>
          <div className="text-[var(--text-muted)]">Peak CPU / Memory</div>
          <div className="mt-1 font-mono font-semibold text-[var(--text-primary)]">
            {active.peakCpuPct}% CPU • {active.peakMemoryGb.toFixed(1)} GB RAM
          </div>
        </div>
        <div>
          <div className="text-[var(--text-muted)]">Failure Risk</div>
          <div className="mt-1">
            <StatusBadge
              status={
                active.failureRiskLevel === 'High'
                  ? 'critical'
                  : active.failureRiskLevel === 'Elevated'
                  ? 'warning'
                  : 'healthy'
              }
              label={`${active.failureRiskLevel} Risk`}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Unified Correlation Timeline Chart */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Unified Execution &amp; Resource Timeline
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Stage duration (sec) overlaid with CPU (%) and Memory (GB) trajectories
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={active.timeline} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="stageLabel"
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar
                  yAxisId="right"
                  dataKey="durationSec"
                  name="Stage Duration (s)"
                  fill="var(--bg-surface-elevated)"
                  stroke="var(--border-strong)"
                  barSize={26}
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="cpuPct"
                  name="CPU %"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="memoryGb"
                  name="Memory (GB)"
                  stroke="var(--status-error)"
                  strokeWidth={2}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rule-Based Explanation & Related Signals */}
        <div className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 text-xs">
          <div className="flex items-start gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2.5 text-[var(--text-secondary)]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              Correlation explanations below use deterministic rule-based mock evaluations rather than a trained ML correlation model.
            </span>
          </div>

          <div className="space-y-2">
            <h4 className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <GitCommitHorizontal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Rule-Based Correlation Findings</span>
            </h4>
            <ul className="space-y-2">
              {active.ruleBasedExplanation.map((line) => (
                <li
                  key={line}
                  className="rounded border border-[var(--border-subtle)] p-2.5 text-[var(--text-primary)]"
                >
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <h4 className="mb-1.5 flex items-center gap-1.5 font-semibold text-[var(--text-secondary)]">
                <AlertTriangle className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
                <span>Related Pipeline Alerts ({active.relatedAlerts.length})</span>
              </h4>
              {active.relatedAlerts.length === 0 ? (
                <p className="text-[var(--text-muted)]">No active pipeline alerts.</p>
              ) : (
                <ul className="space-y-1 text-[var(--text-primary)]">
                  {active.relatedAlerts.map((a) => (
                    <li key={a} className="font-mono text-[11px]">{a}</li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h4 className="mb-1.5 flex items-center gap-1.5 font-semibold text-[var(--text-secondary)]">
                <Layers className="h-3.5 w-3.5 text-[var(--status-error)]" aria-hidden="true" />
                <span>Related Bottlenecks ({active.relatedBottlenecks.length})</span>
              </h4>
              {active.relatedBottlenecks.length === 0 ? (
                <p className="text-[var(--text-muted)]">No bottlenecks associated.</p>
              ) : (
                <ul className="space-y-1 text-[var(--text-primary)]">
                  {active.relatedBottlenecks.map((b) => (
                    <li key={b} className="font-mono text-[11px]">{b}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
