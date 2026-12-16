import { ArrowDownRight, ArrowUpRight, Calculator, ShieldCheck } from 'lucide-react';
import {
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
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import { getTierStatusVariant } from '@/src/mock-data/dataQuality';
import type {
  DatasetQualityRecord,
  QualityModuleTrendPoint,
  TrustScoreSummary,
} from '@/src/types';

interface DataTrustScoreProps {
  trustSummary: TrustScoreSummary;
  trend30d: QualityModuleTrendPoint[];
  datasets: DatasetQualityRecord[];
  onInspectDataset: (dataset: DatasetQualityRecord) => void;
}

export function DataTrustScore({
  trustSummary,
  trend30d,
  datasets,
  onInspectDataset,
}: DataTrustScoreProps) {
  const sortedByTrust = [...datasets].sort(
    (a, b) => b.qualityScore - a.qualityScore
  );
  const highestTrust = sortedByTrust.slice(0, 4);
  const lowestTrust = [...sortedByTrust].reverse().slice(0, 4);

  const delta = (
    trustSummary.overallTrustScore - trustSummary.previousTrustScore
  ).toFixed(1);

  return (
    <section aria-labelledby="dq-trust-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dq-trust-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Enterprise Data Trust Score
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Composite reliability index computed deterministically from weighted quality dimensions.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs">
          <Calculator className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
            {trustSummary.formulaDescription}
          </span>
        </div>
      </div>

      {/* Trust Summary & Dimension Contributions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <ShieldCheck className="h-4 w-4 text-[var(--status-success)]" aria-hidden="true" />
                <span>Composite Trust Score</span>
              </span>
              <StatusBadge status="healthy" label="Trusted Tier" />
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-mono text-4xl font-semibold tabular-nums text-[var(--text-primary)]">
                {trustSummary.overallTrustScore.toFixed(1)}
              </span>
              <span className="font-mono text-sm text-[var(--text-muted)]">/ 100</span>
              <span className="font-mono text-xs tabular-nums text-[var(--status-success)]">
                +{delta} vs prev 30d
              </span>
            </div>
          </div>

          <div className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-2">
            {trustSummary.dimensionContributions.map((item) => (
              <div
                key={item.dimension}
                className="flex items-center justify-between py-1.5 text-xs"
              >
                <div>
                  <span className="font-medium text-[var(--text-primary)]">
                    {item.dimension}
                  </span>
                  <span className="ml-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                    ({item.weightPct}%)
                  </span>
                </div>
                <div className="font-mono tabular-nums">
                  <span className="text-[var(--text-secondary)]">
                    {item.rawScore.toFixed(1)}%
                  </span>
                  <span className="ml-2 font-semibold text-[var(--accent-primary)]">
                    +{item.weightedPoints.toFixed(2)} pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dimension Contribution Chart */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Dimension Contribution Breakdown
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Weighted point contribution to total trust score
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={trustSummary.dimensionContributions}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="dimension"
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" pts" />} />
                <Bar
                  dataKey="weightedPoints"
                  name="Weighted Points"
                  fill="var(--accent-primary)"
                  radius={[4, 4, 0, 0]}
                  barSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Historical Trust Score Trend */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Historical Trust Score Trend
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            30-day weighted enterprise trust trajectory
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trend30d}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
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
                />
                <Tooltip content={<ChartTooltip valueSuffix=" pts" />} />
                <Line
                  type="monotone"
                  dataKey="trustScore"
                  name="Trust Score"
                  stroke="var(--status-success)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Highest & Lowest Trust Datasets */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
              <ArrowUpRight className="h-4 w-4 text-[var(--status-success)]" aria-hidden="true" />
              <span>Highest Trust Datasets</span>
            </h3>
            <span className="text-[11px] text-[var(--text-muted)]">Gold &amp; Silver SLA leaders</span>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {highestTrust.map((ds) => (
              <button
                key={ds.id}
                type="button"
                onClick={() => onInspectDataset(ds)}
                className="flex w-full items-center justify-between py-2 text-left text-xs hover:bg-[var(--bg-hover)]/50 px-1.5 rounded transition-colors cursor-pointer"
              >
                <div>
                  <div className="font-mono font-semibold text-[var(--text-primary)]">
                    {ds.datasetName}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {ds.layer} Layer • {ds.domain}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold tabular-nums text-[var(--status-success)]">
                    {ds.qualityScore.toFixed(1)}%
                  </span>
                  <StatusBadge status={getTierStatusVariant(ds.tier)} label={ds.tier} />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
              <ArrowDownRight className="h-4 w-4 text-[var(--status-error)]" aria-hidden="true" />
              <span>Lowest Trust Datasets</span>
            </h3>
            <span className="text-[11px] text-[var(--text-muted)]">Require remediation</span>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {lowestTrust.map((ds) => (
              <button
                key={ds.id}
                type="button"
                onClick={() => onInspectDataset(ds)}
                className="flex w-full items-center justify-between py-2 text-left text-xs hover:bg-[var(--bg-hover)]/50 px-1.5 rounded transition-colors cursor-pointer"
              >
                <div>
                  <div className="font-mono font-semibold text-[var(--text-primary)]">
                    {ds.datasetName}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {ds.layer} Layer • {ds.failedRuleCount} failing rules
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold tabular-nums text-[var(--status-error)]">
                    {ds.qualityScore.toFixed(1)}%
                  </span>
                  <StatusBadge status={getTierStatusVariant(ds.tier)} label={ds.tier} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
