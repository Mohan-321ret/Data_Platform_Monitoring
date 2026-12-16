import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  Gauge,
  Lightbulb,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import type {
  AICapabilitySummary,
  AIIntelligenceSummaryItem,
  AIOverviewKPIs,
  AIPredictionActivityPoint,
  AIRiskLevel,
  StatusVariant,
} from '@/src/types';

interface IntelligenceOverviewProps {
  kpis: AIOverviewKPIs;
  activity7d: AIPredictionActivityPoint[];
  summaryItems: AIIntelligenceSummaryItem[];
  capabilities: AICapabilitySummary[];
  onNavigateTab: (tabId: string) => void;
}

const RISK_TO_VARIANT: Record<AIRiskLevel, StatusVariant> = {
  Low: 'healthy',
  Medium: 'info',
  High: 'warning',
  Critical: 'critical',
};

export function IntelligenceOverview({
  kpis,
  activity7d,
  summaryItems,
  capabilities,
  onNavigateTab,
}: IntelligenceOverviewProps) {
  const kpiCards: Array<{
    title: string;
    value: string;
    description: string;
    trend: string;
    icon: typeof BrainCircuit;
    status: StatusVariant;
    statusLabel: string;
  }> = [
    {
      title: 'Active ML Models',
      value: String(kpis.activeModels).padStart(2, '0'),
      description: 'Simulated inference pipelines registered',
      trend: '100% online',
      icon: BrainCircuit,
      status: 'healthy',
      statusLabel: 'Active',
    },
    {
      title: 'Total Predictions Today',
      value: kpis.predictionsToday.toLocaleString(),
      description: 'Pipeline, resource, and quality checks',
      trend: '+6.4% vs yesterday',
      icon: Activity,
      status: 'info',
      statusLabel: 'Simulated',
    },
    {
      title: 'High-Risk Predictions',
      value: String(kpis.highRiskPredictions).padStart(2, '0'),
      description: 'Elevated failure or threshold risk',
      trend: '+2 in last 4h',
      icon: ShieldAlert,
      status: 'critical',
      statusLabel: 'Attention',
    },
    {
      title: 'Anomalies Detected',
      value: String(kpis.anomaliesDetected).padStart(2, '0'),
      description: 'Infrastructure, pipeline, & data spikes',
      trend: '3 critical / high',
      icon: AlertTriangle,
      status: 'warning',
      statusLabel: 'Active',
    },
    {
      title: 'Average Prediction Confidence',
      value: `${kpis.avgConfidencePct.toFixed(1)}%`,
      description: 'Simulated ensemble confidence score',
      trend: '-0.3% vs 7d avg',
      icon: Gauge,
      status: 'healthy',
      statusLabel: 'Nominal',
    },
    {
      title: 'Preventive Recommendations',
      value: String(kpis.preventiveRecommendations).padStart(2, '0'),
      description: 'Advisory optimization proposals',
      trend: '4 awaiting review',
      icon: Lightbulb,
      status: 'info',
      statusLabel: 'Advisory',
    },
    {
      title: 'Models Requiring Attention',
      value: String(kpis.modelsRequiringAttention).padStart(2, '0'),
      description: 'Drift or confidence watch triggers',
      trend: '1 drift detected',
      icon: TrendingUp,
      status: kpis.modelsRequiringAttention > 0 ? 'warning' : 'healthy',
      statusLabel: kpis.modelsRequiringAttention > 0 ? 'Watch' : 'Healthy',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section aria-labelledby="ai-kpi-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="ai-kpi-heading"
              className="text-base font-semibold text-[var(--text-primary)]"
            >
              AI Intelligence Overview
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Simulated predictive analytics across pipeline reliability, resource saturation, data volume growth, and quality drift.
            </p>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            Simulated ML Engine · FastAPI Service Ready
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <StatusBadge status={card.status} label={card.statusLabel} />
                </div>

                <div className="mt-3">
                  <div className="text-xs font-medium text-[var(--text-secondary)]">
                    {card.title}
                  </div>
                  <div className="mt-1 font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
                    {card.value}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                    {card.description}
                  </div>
                  <div className="mt-1.5 font-mono text-[11px] text-[var(--accent-primary)]">
                    {card.trend}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Prediction Activity Chart + Intelligence Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Simulated Prediction Activity (Last 7 Days)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Daily simulated inference volume, high-risk flags, and anomaly detections
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--accent-primary)]">
              8,252 total runs / 7d
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={activity7d}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="aiPredVolumeFill" x1="0" y1="0" x2="0" y2="1">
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
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="predictions"
                  name="Simulated Predictions"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                  fill="url(#aiPredVolumeFill)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="highRisk"
                  name="High-Risk Signals"
                  stroke="var(--status-error)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="anomalies"
                  name="Detected Anomalies"
                  stroke="var(--status-warning)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Intelligence Summary */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Operational Intelligence Summary
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Current simulated risk posture across pipelines, resources, volume, and data quality
            </p>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {summaryItems.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      · {item.statusLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <StatusBadge
                    status={RISK_TO_VARIANT[item.riskLevel]}
                    label={item.riskLevel}
                  />
                  <button
                    type="button"
                    onClick={() => onNavigateTab(item.targetTab)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-primary)] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <span>Inspect</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Predictive Intelligence Overview (4 Capabilities) */}
      <section aria-labelledby="ai-capabilities-heading" className="space-y-3">
        <div>
          <h2
            id="ai-capabilities-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Predictive Intelligence Capabilities
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Four core simulated forecasting and risk-scoring modules ready for backend ML model integration.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {capabilities.map((cap) => (
            <div
              key={cap.id}
              className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {cap.status} · Horizon: {cap.horizon}
                    </div>
                    <h3 className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                      {cap.title}
                    </h3>
                  </div>
                  <StatusBadge
                    status={RISK_TO_VARIANT[cap.riskLevel]}
                    label={cap.riskLevel}
                  />
                </div>

                <div className="text-xs font-medium text-[var(--text-primary)]">
                  {cap.latestPrediction}
                </div>

                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>Simulated Confidence</span>
                  <span className="font-mono font-semibold tabular-nums text-[var(--accent-primary)]">
                    {cap.confidencePct}%
                  </span>
                </div>

                <div className="h-24 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={cap.trend} margin={{ top: 4, right: 6, left: 6, bottom: 0 }}>
                      <XAxis
                        dataKey="label"
                        tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<ChartTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="value"
                        name="Simulated Signal"
                        stroke={
                          cap.riskLevel === 'Critical'
                            ? 'var(--status-error)'
                            : cap.riskLevel === 'High'
                            ? 'var(--status-warning)'
                            : 'var(--accent-primary)'
                        }
                        strokeWidth={2}
                        dot={{ r: 2.5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-between"
                  onClick={() => onNavigateTab(cap.targetTab)}
                >
                  <span>View Details</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
