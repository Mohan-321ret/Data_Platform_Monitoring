import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  Clock,
  Cpu,
  Target,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatCard } from '@/src/components/common';
import type {
  AIIntelligenceKPIs,
  ModelPerformancePoint,
  RiskHorizonPoint,
} from '@/src/types';

interface AIOverviewProps {
  kpis: AIIntelligenceKPIs;
  performance14d: ModelPerformancePoint[];
  riskHorizon24h: RiskHorizonPoint[];
}

export function AIOverview({
  kpis,
  performance14d,
  riskHorizon24h,
}: AIOverviewProps) {
  return (
    <section aria-labelledby="ai-overview-heading" className="space-y-5">
      <div>
        <h2
          id="ai-overview-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Adaptive ML Posture &amp; Risk Horizon
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Model precision, lead time ahead of SLA impact, and 24-hour predictive failure risk across enterprise pipelines.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Active ML Models"
          value={String(kpis.activeModels).padStart(2, '0')}
          subtitle="Production inference"
          icon={BrainCircuit}
        />
        <StatCard
          label="Prediction Precision"
          value={`${kpis.predictionPrecisionPct.toFixed(1)}%`}
          subtitle="30d validated"
          icon={Target}
          trend={{ direction: 'up', value: '+1.9%', label: 'vs 30d baseline' }}
        />
        <StatCard
          label="Active Risk Forecasts"
          value={String(kpis.predictedFailures24h).padStart(2, '0')}
          subtitle="Next 24h window"
          icon={AlertTriangle}
        />
        <StatCard
          label="Detected Anomalies"
          value={String(kpis.detectedAnomaliesToday).padStart(2, '0')}
          subtitle="Flagged today"
          icon={Activity}
        />
        <StatCard
          label="Avg Warning Lead Time"
          value={`${kpis.avgLeadTimeMinutes} min`}
          subtitle="Before SLA breach"
          icon={Clock}
          trend={{ direction: 'up', value: '+6 min', label: 'Earlier warning' }}
        />
        <StatCard
          label="Drift Watchlist"
          value={String(kpis.driftWatchlistCount).padStart(2, '0')}
          subtitle="Models PSI > 0.20"
          icon={Cpu}
        />
      </div>

      {/* Dual Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Model Precision &amp; Recall Trend (14 Days)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Rolling validation accuracy across failure and anomaly detectors
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--status-success)]">
              3.2% FPR
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={performance14d}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="aiPrecisionGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-subtle)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[84, 100]}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix="%" />} />
                <Area
                  type="monotone"
                  dataKey="precisionPct"
                  name="Precision"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                  fill="url(#aiPrecisionGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="recallPct"
                  name="Recall"
                  stroke="var(--status-success)"
                  strokeWidth={1.75}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                24-Hour Predictive Risk Horizon
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Forecasted failure probability vs compute pressure score
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--status-warning)]">
              Peak +2h / +6h
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={riskHorizon24h}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-subtle)"
                  vertical={false}
                />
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
                <Bar
                  dataKey="failureRiskScore"
                  name="Failure Risk"
                  fill="var(--status-error)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="resourcePressureScore"
                  name="Compute Pressure"
                  fill="var(--status-warning)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
