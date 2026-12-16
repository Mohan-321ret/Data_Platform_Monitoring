import { useState } from 'react';
import { Cpu, HardDrive, Info, MemoryStick, Network } from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import type {
  AIRiskLevel,
  ForecastTimeRangeOption,
  ResourceForecastProfile,
  ResourceForecastType,
  StatusVariant,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface ResourceForecastingProps {
  forecasts: Record<ResourceForecastType, ResourceForecastProfile>;
}

const RESOURCE_TABS: Array<{
  type: ResourceForecastType;
  label: string;
  icon: typeof Cpu;
}> = [
  { type: 'CPU', label: 'CPU Forecast', icon: Cpu },
  { type: 'Memory', label: 'Memory Forecast', icon: MemoryStick },
  { type: 'Disk', label: 'Disk Forecast', icon: HardDrive },
  { type: 'Network', label: 'Network Forecast', icon: Network },
];

const RISK_VARIANT: Record<AIRiskLevel, StatusVariant> = {
  Low: 'healthy',
  Medium: 'info',
  High: 'warning',
  Critical: 'critical',
};

const TIME_RANGES: Array<{ value: ForecastTimeRangeOption; label: string }> = [
  { value: '6h', label: '6h Window' },
  { value: '24h', label: '24h Window' },
  { value: '7d', label: '7d / Long Horizon' },
];

export function ResourceForecasting({ forecasts }: ResourceForecastingProps) {
  const [selectedResource, setSelectedResource] = useState<ResourceForecastType>('Memory');
  const [timeRange, setTimeRange] = useState<ForecastTimeRangeOption>('24h');
  const [selectedHorizonIdx, setSelectedHorizonIdx] = useState<number>(2);

  const profile = forecasts[selectedResource];
  const chartData = profile.seriesByRange[timeRange];
  const activeSnapshot =
    profile.horizonSnapshots[selectedHorizonIdx] ?? profile.horizonSnapshots[0];

  const yDomain: [number, number] =
    profile.unit === '%' ? [0, 100] : [200, 620];

  return (
    <section aria-labelledby="ai-resource-forecast-heading" className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="ai-resource-forecast-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Resource Utilization Forecasting (Simulated)
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Projected infrastructure consumption with simulated confidence intervals and threshold breach estimation.
          </p>
        </div>

        {/* Resource & Window Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
            {RESOURCE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = selectedResource === tab.type;
              return (
                <button
                  key={tab.type}
                  type="button"
                  onClick={() => {
                    setSelectedResource(tab.type);
                    setSelectedHorizonIdx(2);
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 font-medium transition-colors cursor-pointer whitespace-nowrap',
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.type}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
            {TIME_RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setTimeRange(r.value)}
                className={cn(
                  'rounded px-2.5 py-1.5 font-medium transition-colors cursor-pointer whitespace-nowrap',
                  timeRange === r.value
                    ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Simulated forecast values: Solid lines represent historical observations; dashed lines and shaded upper/lower bounds represent simulated future projections.
        </span>
      </div>

      {/* Horizon Selector Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {profile.horizonSnapshots.map((snap, idx) => {
          const isSelected = idx === selectedHorizonIdx;
          return (
            <button
              key={snap.horizon}
              type="button"
              onClick={() => setSelectedHorizonIdx(idx)}
              className={cn(
                'flex items-center justify-between rounded-lg border p-3.5 text-left transition-colors cursor-pointer',
                isSelected
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/30'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)]/40'
              )}
            >
              <div>
                <div className="text-xs text-[var(--text-muted)]">{snap.label}</div>
                <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {snap.value}
                  {profile.unit === '%' ? '%' : ` ${profile.unit}`}
                </div>
              </div>
              <StatusBadge status={RISK_VARIANT[snap.risk]} label={snap.risk} />
            </button>
          );
        })}
      </div>

      {/* Main Forecast Chart + Metrics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {profile.resourceType} Trajectory — Historical vs Simulated Forecast
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Includes simulated confidence bounds, warning threshold ({profile.warningThreshold}
                {profile.unit}), and critical threshold ({profile.criticalThreshold}
                {profile.unit})
              </p>
            </div>
            <StatusBadge
              status={RISK_VARIANT[profile.riskLevel]}
              label={`${profile.riskLevel} Risk`}
            />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -10, bottom: 0 }}
              >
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
                  domain={yDomain}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={
                    <ChartTooltip
                      valueSuffix={profile.unit === '%' ? '%' : ` ${profile.unit}`}
                    />
                  }
                />
                <ReferenceLine
                  y={profile.warningThreshold}
                  stroke="var(--status-warning)"
                  strokeDasharray="4 4"
                  label={{
                    value: `Warning (${profile.warningThreshold}${profile.unit})`,
                    position: 'insideTopLeft',
                    fill: 'var(--status-warning)',
                    fontSize: 10,
                  }}
                />
                <ReferenceLine
                  y={profile.criticalThreshold}
                  stroke="var(--status-error)"
                  strokeDasharray="4 4"
                  label={{
                    value: `Critical (${profile.criticalThreshold}${profile.unit})`,
                    position: 'insideTopLeft',
                    fill: 'var(--status-error)',
                    fontSize: 10,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="rangeHigh"
                  name="Forecast Upper Bound"
                  stroke="none"
                  fill="var(--accent-primary)"
                  fillOpacity={0.14}
                />
                <Area
                  type="monotone"
                  dataKey="rangeLow"
                  name="Forecast Lower Bound"
                  stroke="none"
                  fill="var(--bg-surface)"
                  fillOpacity={0.85}
                />
                <Line
                  type="monotone"
                  dataKey="historical"
                  name="Historical"
                  stroke="var(--accent-primary)"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="predicted"
                  name="Forecast (Simulated)"
                  stroke="var(--status-warning)"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  dot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Forecast Summary Panel */}
        <div className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs lg:col-span-4">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {profile.resourceType} Capacity Assessment
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2.5">
                <div className="text-[var(--text-muted)]">Current Utilization</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                  {profile.currentUtilization}
                  {profile.unit === '%' ? '%' : ` ${profile.unit}`}
                </div>
              </div>
              <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2.5">
                <div className="text-[var(--text-muted)]">Predicted Peak</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--status-error)]">
                  {profile.predictedPeak}
                  {profile.unit === '%' ? '%' : ` ${profile.unit}`}
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Selected Horizon ({activeSnapshot.horizon})</span>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {activeSnapshot.value}
                  {profile.unit === '%' ? '%' : ` ${profile.unit}`}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Expected Threshold Breach</span>
                <span className="text-right font-mono text-[var(--status-warning)]">
                  {profile.expectedThresholdBreach}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Simulated Confidence</span>
                <span className="font-mono font-semibold text-[var(--accent-primary)]">
                  {profile.forecastConfidencePct}%
                </span>
              </div>
            </div>

            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
              <div className="font-semibold text-[var(--text-primary)]">
                Suggested Preventive Action (Advisory)
              </div>
              <p className="mt-1 text-[var(--text-secondary)]">
                {profile.suggestedAction}
              </p>
            </div>
          </div>

          <div className="mt-3 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-muted)]">
            Simulated forecast profile · No automated scaling executed
          </div>
        </div>
      </div>
    </section>
  );
}
