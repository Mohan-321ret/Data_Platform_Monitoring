import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  RecoveryVerificationRecord,
  RecoveryVerificationStatus,
  StatusVariant,
} from '@/src/types';

interface RecoveryVerificationProps {
  verifications: RecoveryVerificationRecord[];
  onResolveIncident: (incidentId: string) => Promise<void>;
  onReopenIncident: (incidentId: string) => Promise<void>;
}

const VER_VARIANT: Record<RecoveryVerificationStatus, StatusVariant> = {
  Verified: 'healthy',
  'Partially Verified': 'warning',
  'Verification Failed': 'critical',
};

export function RecoveryVerification({
  verifications,
  onResolveIncident,
  onReopenIncident,
}: RecoveryVerificationProps) {
  const [selectedReport, setSelectedReport] =
    useState<RecoveryVerificationRecord | null>(null);

  return (
    <section aria-labelledby="rec-verification-heading" className="space-y-4">
      <div>
        <h2
          id="rec-verification-heading"
          className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
        >
          <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Post-Recovery Verification &amp; Before/After Parity</span>
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Validates whether simulated remediation restored resource utilization, execution latency, and dataset quality targets before resolving incidents.
        </p>
      </div>

      {verifications.length === 0 ? (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-muted)]">
          Execute an approved recovery action in the Simulator to generate a before-and-after verification report.
        </div>
      ) : (
        <div className="space-y-4">
          {verifications.map((ver) => (
            <div
              key={ver.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--accent-primary)]">
                      {ver.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Execution {ver.executionId}</span>
                    <span aria-hidden="true">·</span>
                    <span>Incident {ver.incidentId}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ver.verifiedAt}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                    {ver.recoveryAction}
                  </h3>
                  <p className="mt-0.5 text-[var(--text-secondary)]">
                    Original Issue: {ver.originalIssue}
                  </p>
                </div>

                <StatusBadge status={VER_VARIANT[ver.status]} label={ver.status} />
              </div>

              {/* Before vs After Comparison Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {ver.comparisons.map((cmp) => (
                  <div
                    key={cmp.metric}
                    className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-3"
                  >
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {cmp.metric}
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 font-mono text-sm font-semibold tabular-nums">
                      <span className="text-[var(--status-error)]">
                        {cmp.beforeValue}
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                      <span
                        className={
                          cmp.improved
                            ? 'text-[var(--status-success)]'
                            : 'text-[var(--status-warning)]'
                        }
                      >
                        {cmp.afterValue}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[var(--text-muted)]">
                      Target: {cmp.expectedTarget}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="text-[var(--text-secondary)]">
                  <span className="font-medium text-[var(--text-primary)]">
                    Observed Result:
                  </span>{' '}
                  {ver.observedResult}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedReport(ver)}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View Verification Report</span>
                  </Button>
                  {ver.status === 'Verified' ? (
                    <Button
                      size="sm"
                      onClick={() => void onResolveIncident(ver.incidentId)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark Incident {ver.incidentId} Resolved</span>
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void onReopenIncident(ver.incidentId)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reopen Incident {ver.incidentId}</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ReusableModal
        open={Boolean(selectedReport)}
        onOpenChange={(open) => {
          if (!open) setSelectedReport(null);
        }}
        title={
          selectedReport
            ? `Verification Report ${selectedReport.id} (${selectedReport.incidentId})`
            : 'Verification Report'
        }
        description={selectedReport?.recoveryAction}
        footer={<Button onClick={() => setSelectedReport(null)}>Close</Button>}
      >
        {selectedReport && (
          <div className="space-y-3 text-xs">
            <div className="rounded-md border border-[var(--border-subtle)] p-3">
              <div className="text-[var(--text-muted)]">Expected Result</div>
              <div className="mt-0.5 text-[var(--text-primary)]">
                {selectedReport.expectedResult}
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] p-3">
              <div className="text-[var(--text-muted)]">Simulated Observed Result</div>
              <div className="mt-0.5 text-[var(--text-primary)]">
                {selectedReport.observedResult}
              </div>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
