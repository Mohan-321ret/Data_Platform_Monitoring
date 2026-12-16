import { ArrowRight, Info, Layers, ShieldAlert } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import type { InvestigationCase, OpsSeverity, StatusVariant } from '@/src/types';

interface RootCauseFindingsProps {
  investigation: InvestigationCase;
}

const SEVERITY_VARIANT: Record<OpsSeverity, StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

export function RootCauseFindings({ investigation }: RootCauseFindingsProps) {
  return (
    <section aria-labelledby="rca-results-heading" className="space-y-4">
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--accent-primary)]">
                {investigation.incidentId}
              </span>
              <span aria-hidden="true">·</span>
              <span>{investigation.relatedPipeline}</span>
              <span aria-hidden="true">·</span>
              <span>Simulated RCA Result</span>
            </div>
            <h3
              id="rca-results-heading"
              className="mt-1 text-sm font-semibold text-[var(--text-primary)]"
            >
              Primary Root Cause Assessment
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold tabular-nums text-[var(--accent-primary)]">
              {investigation.overallConfidencePct}% Confidence
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2 text-[11px] text-[var(--text-secondary)]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>
            Simulated findings label: Diagnoses are generated from mock rules and correlate synthetic metrics; verify before applying changes.
          </span>
        </div>

        <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
          {investigation.primaryRootCause}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-3 md:grid-cols-3">
          <div>
            <div className="font-semibold text-[var(--text-secondary)]">
              Contributing Factors
            </div>
            <ul className="mt-1.5 space-y-1 text-[11px] text-[var(--text-muted)]">
              {investigation.contributingFactors.map((factor) => (
                <li key={factor}>• {factor}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-semibold text-[var(--text-secondary)]">
              Affected Components
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-[11px] text-[var(--text-primary)]">
              {investigation.affectedComponents.map((comp) => (
                <span
                  key={comp}
                  className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 px-2 py-0.5"
                >
                  <Layers className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
                  {comp}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="font-semibold text-[var(--text-secondary)]">
              Potential Downstream Impact
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1 font-mono text-[11px] text-[var(--status-warning)]">
              {investigation.downstreamImpact.map((imp, idx) => (
                <span key={imp} className="inline-flex items-center gap-1">
                  <span>{imp}</span>
                  {idx < investigation.downstreamImpact.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Individual Ranked Finding Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {investigation.findings.map((finding) => (
          <div
            key={finding.id}
            className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {finding.category}
                  </span>
                  <h4 className="font-semibold text-[var(--text-primary)]">
                    {finding.title}
                  </h4>
                </div>
                <StatusBadge
                  status={SEVERITY_VARIANT[finding.severity]}
                  label={finding.severity}
                />
              </div>

              <div className="space-y-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-2.5 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Asset:</span>
                  <span className="text-[var(--text-primary)]">{finding.resourceOrAsset}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Observed:</span>
                  <span className="font-semibold text-[var(--status-error)]">
                    {finding.observedMetric}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Expected:</span>
                  <span className="text-[var(--status-success)]">
                    {finding.expectedMetric}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
              <span className="flex items-center gap-1 font-mono font-semibold tabular-nums text-[var(--accent-primary)]">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Confidence: {finding.confidencePct}%</span>
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                {finding.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
