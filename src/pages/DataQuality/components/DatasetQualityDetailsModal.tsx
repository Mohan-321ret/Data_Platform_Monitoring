import { AlertTriangle, CheckCircle2, Clock, Layers, Shield, XCircle } from 'lucide-react';
import {
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { getTierStatusVariant } from '@/src/mock-data/dataQuality';
import type { DatasetQualityRecord } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface DatasetQualityDetailsModalProps {
  dataset: DatasetQualityRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenProfiling?: (datasetName: string) => void;
  onOpenSchema?: (datasetName: string) => void;
}

export function DatasetQualityDetailsModal({
  dataset,
  open,
  onOpenChange,
  onOpenProfiling,
  onOpenSchema,
}: DatasetQualityDetailsModalProps) {
  if (!dataset) return null;

  const dimensions = [
    { label: 'Completeness', value: dataset.completeness },
    { label: 'Uniqueness', value: dataset.uniqueness },
    { label: 'Validity', value: dataset.validity },
    { label: 'Consistency', value: dataset.consistency },
    { label: 'Freshness', value: dataset.freshness },
  ];

  const sampleKeys =
    dataset.sampleProblematicRecords.length > 0
      ? Object.keys(dataset.sampleProblematicRecords[0])
      : [];

  return (
    <ReusableModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Quality Diagnostics: ${dataset.datasetName}`}
      description={`${dataset.layer} Layer • ${dataset.domain} • Owned by ${dataset.owner}`}
      maxWidthClass="max-w-4xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {onOpenProfiling && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  onOpenProfiling(dataset.datasetName);
                }}
              >
                Open Profiling
              </Button>
            )}
            {onOpenSchema && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  onOpenSchema(dataset.datasetName);
                }}
              >
                Inspect Schema
              </Button>
            )}
          </div>
          <Button variant="default" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      }
    >
      <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
        {/* Top Metadata Strip */}
        <div className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3 sm:grid-cols-4">
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Overall Quality</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                {dataset.qualityScore.toFixed(1)}%
              </span>
              <StatusBadge status={getTierStatusVariant(dataset.tier)} label={dataset.tier} />
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Total Records</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[var(--text-primary)]">
              {dataset.totalRecords.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Layer &amp; SLA</div>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
              <Layers className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{dataset.layer}</span>
              <span className="font-mono text-[var(--text-muted)]">({dataset.slaMinutes}m SLA)</span>
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Last Checked</div>
            <div className="mt-1 flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              <span>{dataset.lastChecked}</span>
            </div>
          </div>
        </div>

        {/* Dimension Breakdown & 7-day Trend */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-subtle)] p-3.5">
            <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Shield className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Dimension Score Breakdown</span>
            </h4>
            <div className="space-y-2.5">
              {dimensions.map((dim) => {
                const barColor =
                  dim.value >= 90
                    ? 'bg-[var(--status-success)]'
                    : dim.value >= 75
                    ? 'bg-[var(--accent-primary)]'
                    : dim.value >= 50
                    ? 'bg-[var(--status-warning)]'
                    : 'bg-[var(--status-error)]';
                return (
                  <div key={dim.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-secondary)]">{dim.label}</span>
                      <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                        {dim.value.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                      <div
                        className={cn('h-full rounded-full', barColor)}
                        style={{ width: `${Math.min(100, dim.value)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] p-3.5">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              7-Day Dataset Score Trend
            </h4>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dataset.trend7d} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={['auto', 100]}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip valueSuffix="%" />} />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Quality Score"
                    stroke="var(--accent-primary)"
                    strokeWidth={2}
                    dot={{ r: 3, fill: 'var(--accent-primary)' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Active Warnings & Affected Columns */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-subtle)] p-3.5">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Warnings &amp; Active Findings ({dataset.warnings.length})
            </h4>
            {dataset.warnings.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No active warnings recorded for this dataset.
              </p>
            ) : (
              <ul className="space-y-2">
                {dataset.warnings.map((w) => (
                  <li
                    key={w.id}
                    className="flex items-start gap-2 border-b border-[var(--border-subtle)] pb-2 text-xs last:border-b-0 last:pb-0"
                  >
                    <AlertTriangle
                      className={cn(
                        'mt-0.5 h-3.5 w-3.5 shrink-0',
                        w.severity === 'Critical'
                          ? 'text-[var(--status-error)]'
                          : w.severity === 'High' || w.severity === 'Medium'
                          ? 'text-[var(--status-warning)]'
                          : 'text-[var(--text-muted)]'
                      )}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[var(--text-primary)]">{w.message}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                        Column: {w.column} • Severity: {w.severity}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] p-3.5">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Recent Rule Executions ({dataset.recentChecks.length})
            </h4>
            <div className="space-y-2">
              {dataset.recentChecks.map((chk) => (
                <div
                  key={chk.id}
                  className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2 text-xs last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {chk.passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-[var(--status-error)]" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[var(--text-primary)]">
                        {chk.ruleName}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {chk.executedAt} • Failed rows: {chk.failedRecords.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <StatusBadge
                    status={chk.passed ? 'healthy' : 'critical'}
                    label={chk.passed ? 'Passed' : 'Failed'}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sample Problematic Records */}
        <div className="rounded-lg border border-[var(--border-subtle)] p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Sample Problematic Records
            </h4>
            {dataset.affectedColumns.length > 0 && (
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Affected columns: {dataset.affectedColumns.join(', ')}
              </span>
            )}
          </div>
          {dataset.sampleProblematicRecords.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Zero problematic records sampled in latest quality scan.
            </p>
          ) : (
            <div className="overflow-x-auto rounded border border-[var(--border-subtle)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
                    {sampleKeys.map((k) => (
                      <th key={k} className="px-3 py-2 font-mono font-semibold text-[var(--text-secondary)]">
                        {k}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                  {dataset.sampleProblematicRecords.map((row, idx) => (
                    <tr key={idx}>
                      {sampleKeys.map((k) => (
                        <td key={k} className="px-3 py-2 text-[var(--text-primary)]">
                          {row[k] === null ? (
                            <span className="text-[var(--status-error)]">NULL</span>
                          ) : row[k] === '' ? (
                            <span className="text-[var(--status-warning)]">&quot;&quot;</span>
                          ) : (
                            String(row[k])
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ReusableModal>
  );
}
