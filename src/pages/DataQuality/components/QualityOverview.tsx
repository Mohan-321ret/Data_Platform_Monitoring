import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Database,
  ShieldCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import type {
  QualityDistributionBucket,
  QualityOverviewMetrics,
  QualityTier,
  QualityModuleTrendPoint,
} from '@/src/types';
import { QualityScoreCard } from './QualityScoreCard';

interface QualityOverviewProps {
  metrics: QualityOverviewMetrics;
  trend30d: QualityModuleTrendPoint[];
  distribution: QualityDistributionBucket[];
}

const TIER_COLORS: Record<QualityTier, string> = {
  Excellent: 'var(--status-success)',
  Good: 'var(--accent-primary)',
  Warning: 'var(--status-warning)',
  Critical: 'var(--status-error)',
};

export function QualityOverview({
  metrics,
  trend30d,
  distribution,
}: QualityOverviewProps) {
  return (
    <section aria-labelledby="dq-overview-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dq-overview-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Data Quality Overview
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Platform-wide quality posture across Bronze, Silver, and Gold datasets using consistent score thresholds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
          <span>Thresholds:</span>
          <StatusBadge status="healthy" label="Excellent 90–100" />
          <StatusBadge status="info" label="Good 75–89" />
          <StatusBadge status="warning" label="Warning 50–74" />
          <StatusBadge status="critical" label="Critical <50" />
        </div>
      </div>

      {/* 7 Required KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <QualityScoreCard
          title="Overall Data Quality Score"
          value={`${metrics.overallScore.toFixed(1)}%`}
          comparison={metrics.overallDelta}
          icon={ShieldCheck}
          status="healthy"
          statusLabel="Excellent"
          sparklineData={trend30d.slice(-8).map((p) => p.overallScore)}
          sparklineColor="var(--status-success)"
        />
        <QualityScoreCard
          title="Total Datasets Monitored"
          value={metrics.totalMonitored}
          comparison={metrics.totalMonitoredDelta}
          icon={Database}
          status="info"
          statusLabel="Active"
          sparklineData={[144, 146, 148, 150, 151, 153, 155, 156]}
          sparklineColor="var(--accent-primary)"
        />
        <QualityScoreCard
          title="Healthy Datasets"
          value={metrics.healthyDatasets}
          comparison={metrics.healthyDelta}
          icon={CheckCircle2}
          status="healthy"
          statusLabel=">= 75%"
          sparklineData={[124, 126, 127, 128, 129, 130, 131, 132]}
          sparklineColor="var(--status-success)"
        />
        <QualityScoreCard
          title="Datasets with Warnings"
          value={metrics.warningDatasets}
          comparison={metrics.warningDelta}
          icon={AlertTriangle}
          status="warning"
          statusLabel="50–74%"
          sparklineData={[23, 22, 21, 21, 20, 19, 19, 18]}
          sparklineColor="var(--status-warning)"
        />
        <QualityScoreCard
          title="Critical Datasets"
          value={String(metrics.criticalDatasets).padStart(2, '0')}
          comparison={metrics.criticalDelta}
          icon={AlertOctagon}
          status="critical"
          statusLabel="< 50%"
          sparklineData={[4, 5, 4, 5, 5, 6, 5, 6]}
          sparklineColor="var(--status-error)"
        />
        <QualityScoreCard
          title="Quality Rules Executed Today"
          value={metrics.rulesExecutedToday.toLocaleString()}
          comparison={metrics.rulesExecutedDelta}
          icon={ClipboardCheck}
          status="info"
          statusLabel="Automated"
          sparklineData={[1120, 1154, 1180, 1192, 1210, 1228, 1240, 1248]}
          sparklineColor="var(--accent-primary)"
        />
        <QualityScoreCard
          title="Quality Failures Today"
          value={metrics.failuresToday}
          comparison={metrics.failuresDelta}
          icon={Activity}
          status="warning"
          statusLabel="Investigate"
          sparklineData={trend30d.slice(-8).map((p) => p.failuresCount)}
          sparklineColor="var(--status-warning)"
        />
      </div>

      {/* Charts Row: 30-Day Quality Score Trend & Quality Distribution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                30-Day Quality Score Trend
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Aggregate platform score alongside Completeness and Validity trajectories
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--status-success)]">
              +2.4% over 30d
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trend30d}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="dqScoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[90, 100]}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<ChartTooltip valueSuffix="%" />} />
                <Area
                  type="monotone"
                  dataKey="overallScore"
                  name="Overall Quality"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                  fill="url(#dqScoreFill)"
                />
                <Area
                  type="monotone"
                  dataKey="completeness"
                  name="Completeness"
                  stroke="var(--status-success)"
                  strokeWidth={1.75}
                  fill="transparent"
                />
                <Area
                  type="monotone"
                  dataKey="validity"
                  name="Validity"
                  stroke="var(--status-warning)"
                  strokeWidth={1.75}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Dataset Quality Distribution
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                156 monitored datasets grouped by quality threshold tier
              </p>
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distribution}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="tier"
                  width={76}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" datasets" />} />
                <Bar dataKey="count" name="Datasets" radius={[0, 4, 4, 0]} barSize={20}>
                  {distribution.map((entry) => (
                    <Cell key={entry.tier} fill={TIER_COLORS[entry.tier]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-2">
            {distribution.map((bucket) => (
              <div
                key={bucket.tier}
                className="flex items-center justify-between py-1.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: TIER_COLORS[bucket.tier] }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[var(--text-primary)]">{bucket.tier}</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    ({bucket.rangeLabel})
                  </span>
                </div>
                <div className="font-mono tabular-nums text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-primary)]">{bucket.count}</span>
                  <span className="ml-2 text-[var(--text-muted)]">({bucket.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
