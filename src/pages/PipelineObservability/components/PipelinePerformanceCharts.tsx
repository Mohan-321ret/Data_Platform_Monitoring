import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, FilterDropdown } from '@/src/components/common';
import type {
  FilterOption,
  MonitoredPipeline,
  PipelineComparisonItem,
  PipelineDurationPoint,
  PipelineSuccessFailPoint,
  PipelineThroughputPoint,
} from '@/src/types';

interface PipelinePerformanceChartsProps {
  pipelines: MonitoredPipeline[];
  selectedPipelineId: string;
  onSelectPipelineId: (id: string) => void;
  duration7d: PipelineDurationPoint[];
  successFailTrend: PipelineSuccessFailPoint[];
  throughput: PipelineThroughputPoint[];
  comparison: PipelineComparisonItem[];
}

export function PipelinePerformanceCharts({
  pipelines,
  selectedPipelineId,
  onSelectPipelineId,
  duration7d,
  successFailTrend,
  throughput,
  comparison,
}: PipelinePerformanceChartsProps) {
  const pipelineOptions: FilterOption[] = pipelines.slice(0, 6).map((p) => ({
    value: p.id,
    label: p.name,
  }));

  const selectedName =
    pipelines.find((p) => p.id === selectedPipelineId)?.name ?? 'Selected Pipeline';

  return (
    <section aria-labelledby="po-analytics-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="po-analytics-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Pipeline Performance Analytics
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Execution duration baselines, success/failure velocity, throughput per minute, and cross-pipeline benchmarks.
          </p>
        </div>

        <FilterDropdown
          label="Throughput Pipeline"
          options={pipelineOptions}
          selectedValue={selectedPipelineId}
          onSelect={onSelectPipelineId}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Execution Duration Trend (7d) */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Execution Duration Trend (7 Days)
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Average vs P95 execution duration in minutes
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={duration7d} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="m"
                />
                <Tooltip content={<ChartTooltip valueSuffix=" min" />} />
                <Line
                  type="monotone"
                  dataKey="avgMinutes"
                  name="Avg Duration"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="p95Minutes"
                  name="P95 Duration"
                  stroke="var(--status-warning)"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Success & Failure Trend */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Success &amp; Failure Execution Trend
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Completed vs failed runs across 4-hour operational windows
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={successFailTrend} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" runs" />} />
                <Bar dataKey="successful" name="Successful" fill="var(--status-success)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="failed" name="Failed" fill="var(--status-error)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline Throughput */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Pipeline Throughput: <span className="text-[var(--accent-primary)]">{selectedName}</span>
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Records processed per minute across recent execution intervals
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={throughput} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="poThroughputFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--status-success)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--status-success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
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
                <Tooltip content={<ChartTooltip valueSuffix=" rec/min" />} />
                <Area
                  type="monotone"
                  dataKey="recordsPerMin"
                  name="Throughput"
                  stroke="var(--status-success)"
                  strokeWidth={2}
                  fill="url(#poThroughputFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline Comparison */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Cross-Pipeline Comparison
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Average execution duration (min) and failure counts across key workflows
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparison} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="pipelineName"
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="avgDurationMin" name="Avg Duration (min)" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="failureCount" name="Failures (7d)" fill="var(--status-error)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
