import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { getQualityTier, getTierStatusVariant } from '@/src/mock-data/dataQuality';
import type { QualityDimensionDetail } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface QualityDimensionsProps {
  dimensions: QualityDimensionDetail[];
}

export function QualityDimensions({ dimensions }: QualityDimensionsProps) {
  const [selectedDimension, setSelectedDimension] =
    useState<QualityDimensionDetail | null>(null);

  return (
    <section aria-labelledby="dq-dimensions-heading" className="space-y-4">
      <div>
        <h2
          id="dq-dimensions-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Data Quality Dimensions
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Multi-dimensional reliability tracking across Completeness, Uniqueness, Validity, Consistency, and Freshness.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        {dimensions.map((dim) => {
          const tier = getQualityTier(dim.score);
          const variant = getTierStatusVariant(tier);
          const delta = (dim.score - dim.previousScore).toFixed(1);
          const barClass =
            dim.score >= 90
              ? 'bg-[var(--status-success)]'
              : dim.score >= 75
              ? 'bg-[var(--accent-primary)]'
              : dim.score >= 50
              ? 'bg-[var(--status-warning)]'
              : 'bg-[var(--status-error)]';

          return (
            <div
              key={dim.key}
              className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {dim.name}
                    </h3>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      Weight: {dim.weightPercent}%
                    </span>
                  </div>
                  <StatusBadge status={variant} label={tier} />
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                    {dim.score.toFixed(1)}%
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--status-success)]">
                    +{delta}% vs 7d
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                  <div
                    className={cn('h-full rounded-full', barClass)}
                    style={{ width: `${Math.min(100, dim.score)}%` }}
                  />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                  <div>
                    <div className="text-[11px] text-[var(--text-muted)]">Failures</div>
                    <div className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                      {dim.failureCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--text-muted)]">Affected Cols</div>
                    <div className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                      {dim.affectedColumnsCount}
                    </div>
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full justify-between"
                onClick={() => setSelectedDimension(dim)}
              >
                <span>View details</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          );
        })}
      </div>

      <ReusableModal
        open={Boolean(selectedDimension)}
        onOpenChange={(open) => {
          if (!open) setSelectedDimension(null);
        }}
        title={`${selectedDimension?.name ?? ''} Dimension Details`}
        description={selectedDimension?.description}
        maxWidthClass="max-w-2xl"
        footer={
          <Button variant="default" size="sm" onClick={() => setSelectedDimension(null)}>
            Close
          </Button>
        }
      >
        {selectedDimension && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3 text-xs">
              <div>
                <div className="text-[var(--text-muted)]">Current Score</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                  {selectedDimension.score.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Open Failures</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-[var(--status-warning)]">
                  {selectedDimension.failureCount}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">Trust Formula Weight</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-[var(--accent-primary)]">
                  {selectedDimension.weightPercent}%
                </div>
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Impacted Columns
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedDimension.affectedColumnsSample.map((col) => (
                  <span
                    key={col}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 py-0.5 font-mono text-xs text-[var(--text-primary)]"
                  >
                    {col}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-subtle)] p-3">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Lowest-Scoring Datasets
                </h4>
                <div className="space-y-2 text-xs">
                  {selectedDimension.affectedDatasets.map((ds) => (
                    <div
                      key={ds.datasetName}
                      className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-1.5 last:border-b-0 last:pb-0"
                    >
                      <span className="font-mono text-[var(--text-primary)]">
                        {ds.datasetName}
                      </span>
                      <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                        {ds.score.toFixed(1)}% ({ds.issues} issues)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] p-3">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Top Quality Rules
                </h4>
                <div className="space-y-2 text-xs">
                  {selectedDimension.topChecks.map((chk) => (
                    <div
                      key={chk.ruleName}
                      className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-1.5 last:border-b-0 last:pb-0"
                    >
                      <span className="flex items-center gap-1.5 text-[var(--text-primary)]">
                        {chk.failures === 0 ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" />
                        ) : (
                          <ShieldAlert className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
                        )}
                        <span>{chk.ruleName}</span>
                      </span>
                      <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                        {chk.passRate.toFixed(2)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
