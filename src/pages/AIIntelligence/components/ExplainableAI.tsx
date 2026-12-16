import { ArrowDownRight, ArrowUpRight, Info, Layers, SearchCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip } from '@/src/components/common';
import type { PipelinePredictionRecord } from '@/src/types';

interface ExplainableAIProps {
  prediction: PipelinePredictionRecord;
}

export function ExplainableAI({ prediction }: ExplainableAIProps) {
  const primaryFactors = prediction.contributingFactors.filter(
    (f) => f.category === 'Primary'
  );
  const secondaryFactors = prediction.contributingFactors.filter(
    (f) => f.category === 'Secondary'
  );
  const protectiveFactors = prediction.contributingFactors.filter(
    (f) => f.category === 'Protective'
  );

  const chartData = prediction.contributingFactors.map((f) => ({
    name: f.factor,
    contribution: f.contributionPct,
    direction: f.direction,
  }));

  return (
    <section
      aria-labelledby="ai-xai-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h3
            id="ai-xai-heading"
            className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
          >
            <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Explainable AI — Simulated Feature Attribution ({prediction.pipelineName})</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            SHAP-style directional feature contribution breakdown explaining why the simulated failure risk is{' '}
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              {prediction.failureProbabilityPct}%
            </span>
            .
          </p>
        </div>

        <span className="text-xs font-mono text-[var(--text-muted)]">
          Simulated Attribution · Not Live SHAP
        </span>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Disclosure: Contribution percentages represent simulated feature attribution heuristics designed to demonstrate explainability UI before backend Python SHAP integration.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Horizontal Contribution Bar Chart */}
        <div className="rounded-md border border-[var(--border-subtle)] p-4 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              Feature Risk Contribution (%)
            </span>
            <span className="text-[var(--text-muted)]">
              (+) Increases Risk · (-) Reduces Risk
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[-40, 55]}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <ReferenceLine x={0} stroke="var(--border-strong)" />
                <Tooltip content={<ChartTooltip valueSuffix="% impact" />} />
                <Bar dataKey="contribution" name="Simulated Contribution" radius={[3, 3, 3, 3]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.contribution >= 0
                          ? 'var(--status-error)'
                          : 'var(--status-success)'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ranked Breakdown & Investigation Steps */}
        <div className="space-y-4 lg:col-span-6 text-xs">
          {/* Primary Risk Factor */}
          <div className="rounded-md border border-rose-500/30 bg-rose-500/5 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
              Primary Risk Driver
            </div>
            {primaryFactors.length === 0 ? (
              <p className="mt-1 text-[var(--text-secondary)]">
                No single primary risk driver exceeds warning thresholds.
              </p>
            ) : (
              primaryFactors.map((f) => (
                <div key={f.factor} className="mt-1.5 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">{f.factor}</div>
                    <div className="text-[var(--text-secondary)]">
                      Observed: {f.observedSignal} (Baseline: {f.baselineSignal})
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-rose-400 whitespace-nowrap">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />+{f.contributionPct}%
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Secondary Risk Factors */}
          <div className="rounded-md border border-[var(--border-subtle)] p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Secondary Risk Drivers
            </div>
            <div className="mt-2 divide-y divide-[var(--border-subtle)]">
              {secondaryFactors.map((f) => (
                <div key={f.factor} className="flex items-center justify-between gap-2 py-1.5 first:pt-0 last:pb-0">
                  <div>
                    <span className="font-medium text-[var(--text-primary)]">{f.factor}</span>
                    <span className="ml-2 text-[var(--text-muted)]">{f.observedSignal}</span>
                  </div>
                  <span className="font-mono font-semibold text-amber-400 whitespace-nowrap">
                    +{f.contributionPct}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Protective Signals Reducing Failure Probability */}
          <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              Signals Reducing Failure Probability
            </div>
            {protectiveFactors.map((f) => (
              <div key={f.factor} className="mt-1.5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-medium text-[var(--text-primary)]">{f.factor}</span>
                  <span className="ml-2 text-[var(--text-secondary)]">{f.observedSignal}</span>
                </div>
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-400 whitespace-nowrap">
                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                  {f.contributionPct}%
                </span>
              </div>
            ))}
          </div>

          {/* Investigation Steps */}
          <div className="rounded-md border border-[var(--border-subtle)] p-3.5">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
              <SearchCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Recommended Investigation Steps</span>
            </div>
            <ol className="mt-2 list-decimal space-y-1 pl-4 text-[var(--text-secondary)]">
              {prediction.investigationSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
