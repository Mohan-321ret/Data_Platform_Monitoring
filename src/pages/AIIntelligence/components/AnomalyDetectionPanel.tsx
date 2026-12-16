import { useMemo, useState } from 'react';
import { Check, ShieldAlert, SlidersHorizontal, XCircle } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartTooltip,
  DataTable,
  FilterDropdown,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  AnomalyScoreSeriesPoint,
  FilterOption,
  MLAnomalyStatus,
  MLDetectedAnomaly,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface AnomalyDetectionPanelProps {
  anomalies: MLDetectedAnomaly[];
  series: AnomalyScoreSeriesPoint[];
  onUpdateStatus: (id: string, status: MLAnomalyStatus) => Promise<void>;
  onEscalateToRCA: (incidentId?: string) => void;
}

const SEVERITY_VARIANT: Record<MLDetectedAnomaly['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
};

const ANOMALY_STATUS_VARIANT: Record<MLAnomalyStatus, StatusVariant> = {
  Open: 'warning',
  Confirmed: 'critical',
  Mitigated: 'healthy',
  'False Positive': 'neutral',
};

export function AnomalyDetectionPanel({
  anomalies,
  series,
  onUpdateStatus,
  onEscalateToRCA,
}: AnomalyDetectionPanelProps) {
  const [threshold, setThreshold] = useState<number>(0.75);
  const [domainFilter, setDomainFilter] = useState<string>('all');

  const domainOptions: FilterOption[] = [
    { value: 'all', label: 'All Domains', count: anomalies.length },
    { value: 'Pipeline', label: 'Pipeline', count: anomalies.filter((a) => a.domain === 'Pipeline').length },
    { value: 'Data Quality', label: 'Data Quality', count: anomalies.filter((a) => a.domain === 'Data Quality').length },
    { value: 'Infrastructure', label: 'Infrastructure', count: anomalies.filter((a) => a.domain === 'Infrastructure').length },
    { value: 'Schema', label: 'Schema', count: anomalies.filter((a) => a.domain === 'Schema').length },
  ];

  const filtered = useMemo(
    () =>
      anomalies.filter((a) => {
        if (domainFilter !== 'all' && a.domain !== domainFilter) return false;
        return true;
      }),
    [anomalies, domainFilter]
  );

  const aboveThresholdCount = useMemo(
    () => filtered.filter((a) => a.anomalyScore >= threshold).length,
    [filtered, threshold]
  );

  const columns: TableColumn<MLDetectedAnomaly>[] = [
    {
      key: 'id',
      header: 'ID',
      sortable: true,
      sortAccessor: (row) => row.id,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
          {row.id}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Anomaly Signal',
      sortable: true,
      sortAccessor: (row) => row.title,
      render: (row) => (
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">
            {row.title}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {row.assetName} · {row.domain} · {row.detectedAt}
          </div>
        </div>
      ),
    },
    {
      key: 'anomalyScore',
      header: 'Score',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.anomalyScore,
      render: (row) => (
        <span
          className={`font-mono text-xs font-semibold tabular-nums ${
            row.anomalyScore >= threshold
              ? 'text-[var(--status-error)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          {row.anomalyScore.toFixed(2)}
        </span>
      ),
    },
    {
      key: 'baselineVsObserved',
      header: 'Baseline vs Observed',
      render: (row) => (
        <div className="font-mono text-[11px]">
          <div className="text-[var(--text-muted)]">Exp: {row.baselineExpected}</div>
          <div className="text-[var(--text-primary)]">Obs: {row.observedValue}</div>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      sortAccessor: (row) => row.severity,
      render: (row) => (
        <StatusBadge status={SEVERITY_VARIANT[row.severity]} label={row.severity} />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={ANOMALY_STATUS_VARIANT[row.status]} label={row.status} />
      ),
    },
    {
      key: 'actions',
      header: 'Triage Actions',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {row.status === 'Open' && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void onUpdateStatus(row.id, 'Confirmed')}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Confirm</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void onUpdateStatus(row.id, 'False Positive')}
              >
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dismiss</span>
              </Button>
            </>
          )}
          {row.correlatedIncidentId && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEscalateToRCA(row.correlatedIncidentId)}
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>RCA</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="ai-anomaly-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="ai-anomaly-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Adaptive Anomaly Detection Stream
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Tune sensitivity thresholds against rolling isolation forest baselines and triage flagged pipeline, schema, or resource deviations.
          </p>
        </div>

        <FilterDropdown
          label="Domain"
          options={domainOptions}
          selectedValue={domainFilter}
          onSelect={setDomainFilter}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Anomaly Score Chart */}
        <div className="lg:col-span-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Composite Anomaly Score vs Baseline
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Observed ensemble anomaly index plotted against active sensitivity threshold ({threshold.toFixed(2)})
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--status-error)]">
              {aboveThresholdCount} alerts above threshold
            </span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="aiAnomalyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--status-error)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--status-error)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-subtle)"
                  vertical={false}
                />
                <XAxis
                  dataKey="timestamp"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 1]}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <ReferenceLine
                  y={threshold}
                  stroke="var(--status-warning)"
                  strokeDasharray="4 4"
                />
                <Area
                  type="monotone"
                  dataKey="observedScore"
                  name="Observed Score"
                  stroke="var(--status-error)"
                  strokeWidth={2}
                  fill="url(#aiAnomalyGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="baselineScore"
                  name="Normal Baseline"
                  stroke="var(--accent-primary)"
                  strokeWidth={1.5}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sensitivity Threshold Control */}
        <div className="lg:col-span-4 flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
              <SlidersHorizontal className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Sensitivity Threshold Tuner</span>
            </div>
            <p className="text-[var(--text-secondary)]">
              Adjust minimum ensemble score required to page incidents. Higher thresholds filter low-confidence noise.
            </p>
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between font-mono">
                <span className="text-[var(--text-muted)]">Alert Cutoff</span>
                <span className="text-base font-semibold tabular-nums text-[var(--accent-primary)]">
                  {threshold.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.55}
                max={0.95}
                step={0.05}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                aria-label="Anomaly sensitivity threshold"
                className="w-full accent-[var(--accent-primary)] cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)]">
                <span>0.55 (Sensitive)</span>
                <span>0.95 (Strict)</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3">
            <div>
              <div className="text-[var(--text-muted)]">Triggered Alerts</div>
              <div className="font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                {aboveThresholdCount} / {filtered.length}
              </div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">False Positive Rate</div>
              <div className="font-mono text-lg font-semibold tabular-nums text-[var(--status-success)]">
                {threshold >= 0.8 ? '1.8%' : threshold >= 0.7 ? '3.2%' : '6.4%'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.id}
        emptyTitle="No anomalies in selected domain"
        emptyDescription="Switch domain filter to view active ML anomaly alerts."
      />
    </section>
  );
}
