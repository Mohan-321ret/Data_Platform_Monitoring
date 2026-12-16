import { Check, FlaskConical, Info } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, DataTable, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  AnomalyStatus,
  ResourceAnomaly,
  ResourceAnomalyPoint,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface ResourceAnomaliesProps {
  series: ResourceAnomalyPoint[];
  anomalies: ResourceAnomaly[];
  onSimulateAnomaly: () => Promise<void>;
  onUpdateStatus: (id: string, status: AnomalyStatus) => Promise<void>;
}

const SEVERITY_VARIANT: Record<ResourceAnomaly['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

export function ResourceAnomalies({
  series,
  anomalies,
  onSimulateAnomaly,
  onUpdateStatus,
}: ResourceAnomaliesProps) {
  const columns: TableColumn<ResourceAnomaly>[] = [
    {
      key: 'id',
      header: 'Anomaly ID',
      render: (a) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
            {a.id}
          </span>
          {a.simulated && (
            <span className="rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
              SIM
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'resource',
      header: 'Resource & Pattern',
      render: (a) => (
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">{a.title}</div>
          <div className="text-[11px] text-[var(--text-muted)]">{a.resource}</div>
        </div>
      ),
    },
    {
      key: 'observed',
      header: 'Expected vs Observed',
      render: (a) => (
        <div className="font-mono text-[11px]">
          <div className="text-[var(--text-muted)]">Expected: {a.expectedValue}</div>
          <div className="text-[var(--status-error)]">
            Observed: {a.observedValue} ({a.deviation})
          </div>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (a) => (
        <StatusBadge status={SEVERITY_VARIANT[a.severity]} label={a.severity} />
      ),
    },
    {
      key: 'detectedTime',
      header: 'Detected',
      render: (a) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">{a.detectedTime}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => (
        <StatusBadge
          status={
            a.status === 'Active'
              ? 'critical'
              : a.status === 'Reviewed'
              ? 'healthy'
              : 'neutral'
          }
          label={a.status}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (a) =>
        a.status === 'Active' ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => void onUpdateStatus(a.id, 'Reviewed')}
          >
            <Check className="h-3 w-3" aria-hidden="true" />
            <span>Mark Reviewed</span>
          </Button>
        ) : (
          <span className="text-xs text-[var(--text-muted)]">Reviewed</span>
        ),
    },
  ];

  return (
    <section aria-labelledby="ri-anomalies-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="ri-anomalies-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Resource Anomaly Monitoring
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Highlights unexpected compute, memory, disk, and database deviations against historical baselines.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => void onSimulateAnomaly()}>
          <FlaskConical className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
          <span>Simulate Anomaly</span>
        </Button>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Simulated detection notice: Anomaly points below are generated from predefined mock telemetry rules for demonstration, not an actual trained ML model.
        </span>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h3 className="mb-1 text-sm font-semibold text-[var(--text-primary)]">
          Simulated Resource Baseline vs Anomalous Spikes
        </h3>
        <p className="mb-3 text-xs text-[var(--text-muted)]">
          Red dot markers highlight simulated anomalous utilization excursions above baseline
        </p>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 8, right: 16, left: -14, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--border-subtle)' }}
                tickLine={false}
              />
              <YAxis
                domain={[40, 100]}
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                unit="%"
              />
              <Tooltip content={<ChartTooltip valueSuffix="%" />} />
              <Line
                type="monotone"
                dataKey="baseline"
                name="Expected Baseline"
                stroke="var(--text-muted)"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="value"
                name="Observed Utilization"
                stroke="var(--accent-primary)"
                strokeWidth={2}
                dot={(props) => {
                  const { cx, cy, payload } = props as {
                    cx?: number;
                    cy?: number;
                    payload?: ResourceAnomalyPoint;
                  };
                  if (cx == null || cy == null) return <g />;
                  if (payload?.isAnomaly) {
                    return (
                      <circle
                        key={`anom-${payload.time}`}
                        cx={cx}
                        cy={cy}
                        r={5}
                        fill="var(--status-error)"
                        stroke="var(--bg-surface)"
                        strokeWidth={2}
                      />
                    );
                  }
                  return (
                    <circle
                      key={`norm-${payload?.time}`}
                      cx={cx}
                      cy={cy}
                      r={2.5}
                      fill="var(--accent-primary)"
                    />
                  );
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={anomalies}
        rowKey={(a) => a.id}
      />
    </section>
  );
}
