import { AlertCircle, CheckCircle2, Clock, Cpu } from 'lucide-react';
import {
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
import type { AIRiskLevel, PipelinePredictionRecord, StatusVariant } from '@/src/types';

interface PredictionDetailsProps {
  prediction: PipelinePredictionRecord;
  onStagePreventiveTicket?: (pipelineName: string) => void;
}

const RISK_VARIANT: Record<AIRiskLevel, StatusVariant> = {
  Low: 'healthy',
  Medium: 'info',
  High: 'warning',
  Critical: 'critical',
};

export function PredictionDetails({
  prediction,
  onStagePreventiveTicket,
}: PredictionDetailsProps) {
  return (
    <section
      aria-labelledby="ai-pred-details-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-mono">{prediction.id}</span>
            <span aria-hidden="true">·</span>
            <span>{prediction.layer} Layer</span>
            <span aria-hidden="true">·</span>
            <span>Horizon: {prediction.horizon}</span>
            <span aria-hidden="true">·</span>
            <span>Simulated Prediction</span>
          </div>
          <h3
            id="ai-pred-details-heading"
            className="mt-1 text-base font-semibold text-[var(--text-primary)]"
          >
            Prediction Deep Dive — {prediction.pipelineName}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status={RISK_VARIANT[prediction.riskLevel]}
            label={`${prediction.riskLevel} Risk`}
          />
          {onStagePreventiveTicket && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onStagePreventiveTicket(prediction.pipelineName)}
            >
              Stage Preventive Review
            </Button>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5 text-xs">
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
          <div className="text-[var(--text-muted)]">Failure Probability (Simulated)</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--status-error)]">
            {prediction.failureProbabilityPct}%
          </div>
        </div>
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
          <div className="text-[var(--text-muted)]">Simulated Confidence</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--accent-primary)]">
            {prediction.confidencePct}%
          </div>
        </div>
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
          <div className="text-[var(--text-muted)]">Predicted Execution</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
            {prediction.predictedDurationMin} min
          </div>
        </div>
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
          <div className="text-[var(--text-muted)]">Historical Average</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--text-secondary)]">
            {prediction.historicalAvgDurationMin} min
          </div>
        </div>
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
          <div className="text-[var(--text-muted)]">Predicted At</div>
          <div className="mt-1 font-mono text-xs font-medium text-[var(--text-primary)]">
            {prediction.predictedAt}
          </div>
        </div>
      </div>

      {/* Charts Row: Historical vs Predicted Duration & Resource Usage Trend */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-md border border-[var(--border-subtle)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Historical Execution Trend vs Predicted Duration</span>
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">Solid: Historical · Dashed: Predicted</span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={prediction.historicalExecutionTrend}
                margin={{ top: 6, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="run"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" min" />} />
                <Line
                  type="monotone"
                  dataKey="durationMin"
                  name="Historical Duration"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="predictedMin"
                  name="Predicted Duration (Simulated)"
                  stroke="var(--status-error)"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-md border border-[var(--border-subtle)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <Cpu className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
              <span>Worker Resource Usage Trend</span>
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">CPU &amp; Memory %</span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={prediction.resourceUsageTrend}
                margin={{ top: 6, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="window"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix="%" />} />
                <Line
                  type="monotone"
                  dataKey="memoryPct"
                  name="Memory Usage"
                  stroke="var(--status-error)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="cpuPct"
                  name="CPU Usage"
                  stroke="var(--status-warning)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Failures & Preventive Recommendations */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
        <div className="rounded-md border border-[var(--border-subtle)] p-4">
          <h4 className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
            <AlertCircle className="h-3.5 w-3.5 text-[var(--status-error)]" aria-hidden="true" />
            <span>Recent Failure History ({prediction.recentFailures.length})</span>
          </h4>
          {prediction.recentFailures.length === 0 ? (
            <p className="mt-2 text-[var(--text-muted)]">
              No pipeline failures recorded in the recent 14-day window.
            </p>
          ) : (
            <ul className="mt-2.5 space-y-2">
              {prediction.recentFailures.map((fail) => (
                <li
                  key={fail.runId}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2.5"
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-semibold text-[var(--status-error)]">{fail.runId}</span>
                    <span className="text-[var(--text-muted)]">{fail.timestamp}</span>
                  </div>
                  <div className="mt-1 text-[var(--text-secondary)]">{fail.reason}</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-md border border-[var(--border-subtle)] p-4">
          <h4 className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" />
            <span>Recommended Preventive Actions (Advisory)</span>
          </h4>
          <ul className="mt-2.5 space-y-1.5 text-[var(--text-secondary)]">
            {prediction.preventiveActions.map((action) => (
              <li key={action} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
