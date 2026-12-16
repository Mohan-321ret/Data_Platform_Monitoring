import { useState } from 'react';
import { CheckCircle2, Search, UserCheck } from 'lucide-react';
import { ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FailureWorkflowStatus,
  QualityFailure,
  StatusVariant,
} from '@/src/types';

interface QualityFailureDetailsProps {
  failure: QualityFailure | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateStatus: (id: string, status: FailureWorkflowStatus) => Promise<void>;
  onAssignOwner: (id: string, owner: string) => Promise<void>;
}

const OWNERS = [
  'Maya Lin',
  'Marcus Vance',
  'Elena Rostova',
  'Priya Nair',
  'Data Ingestion Guild',
];

const SEVERITY_VARIANT: Record<QualityFailure['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const WORKFLOW_VARIANT: Record<FailureWorkflowStatus, StatusVariant> = {
  Open: 'critical',
  Investigating: 'warning',
  Resolved: 'healthy',
};

export function QualityFailureDetails({
  failure,
  open,
  onOpenChange,
  onUpdateStatus,
  onAssignOwner,
}: QualityFailureDetailsProps) {
  const [selectedOwner, setSelectedOwner] = useState(OWNERS[0]);

  if (!failure) return null;

  const sampleKeys =
    failure.sampleFailedRecords.length > 0
      ? Object.keys(failure.sampleFailedRecords[0])
      : [];

  return (
    <ReusableModal
      open={open}
      onOpenChange={onOpenChange}
      title={`${failure.id}: ${failure.ruleName}`}
      description={`${failure.datasetName} (${failure.layer} Layer) • Detected ${failure.detectedAt}`}
      maxWidthClass="max-w-3xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {failure.status === 'Open' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void onUpdateStatus(failure.id, 'Investigating')}
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start Investigating</span>
              </Button>
            )}
            {failure.status !== 'Resolved' && (
              <Button
                variant="default"
                size="sm"
                onClick={() => void onUpdateStatus(failure.id, 'Resolved')}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark Resolved</span>
              </Button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      }
    >
      <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={SEVERITY_VARIANT[failure.severity]} label={failure.severity} />
            <StatusBadge status={WORKFLOW_VARIANT[failure.status]} label={failure.status} />
            <span className="font-mono text-[var(--text-secondary)]">
              Rule: {failure.ruleId} • {failure.failedRecords.toLocaleString()} failed records
            </span>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Assign failure owner"
              value={selectedOwner}
              onChange={(e) => setSelectedOwner(e.target.value)}
              className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
            >
              {OWNERS.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onAssignOwner(failure.id, selectedOwner)}
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Assign</span>
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <h4 className="font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Failure Description
          </h4>
          <p className="text-sm text-[var(--text-primary)]">{failure.description}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-subtle)] p-3">
            <div className="font-semibold text-[var(--text-secondary)]">Expected Value</div>
            <div className="mt-1 font-mono text-[var(--status-success)]">
              {failure.expectedValue}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] p-3">
            <div className="font-semibold text-[var(--text-secondary)]">Actual Observed</div>
            <div className="mt-1 font-mono text-[var(--status-error)]">
              {failure.actualObserved}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-subtle)] p-3">
            <div className="font-semibold text-[var(--text-secondary)]">Downstream Impact</div>
            <p className="mt-1 text-[var(--text-primary)]">{failure.businessImpact}</p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] p-3">
            <div className="font-semibold text-[var(--text-secondary)]">Suggested Corrective Action</div>
            <p className="mt-1 text-[var(--text-primary)]">{failure.suggestedAction}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Sample Failed Records
            </h4>
            <span className="font-mono text-[var(--text-muted)]">
              Columns: {failure.affectedColumns.join(', ')} • Owner: {failure.owner}
            </span>
          </div>
          <div className="overflow-x-auto rounded border border-[var(--border-subtle)]">
            <table className="w-full border-collapse text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
                  {sampleKeys.map((k) => (
                    <th key={k} className="px-3 py-2 font-semibold text-[var(--text-secondary)]">
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {failure.sampleFailedRecords.map((row, idx) => (
                  <tr key={idx}>
                    {sampleKeys.map((k) => (
                      <td key={k} className="px-3 py-2 text-[var(--text-primary)]">
                        {row[k] === null ? (
                          <span className="text-[var(--status-error)]">NULL</span>
                        ) : row[k] === '' ? (
                          <span className="text-[var(--status-warning)]">&quot;&quot;</span>
                        ) : (
                          String(row[k])
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ReusableModal>
  );
}
