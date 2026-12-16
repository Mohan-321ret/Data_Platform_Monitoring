import { useState } from 'react';
import { Link2, RotateCcw, ShieldCheck } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type {
  IncidentLifecycleStatus,
  IncidentRecord,
  OpsSeverity,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface IncidentAssignmentProps {
  incident: IncidentRecord;
  allIncidents: IncidentRecord[];
  owners: string[];
  onChangeStatus: (status: IncidentLifecycleStatus) => Promise<void>;
  onAssignOwner: (owner: string) => Promise<void>;
  onChangeSeverity: (severity: OpsSeverity) => Promise<void>;
  onLinkIncident: (targetId: string) => Promise<void>;
}

const LIFECYCLE_STEPS: IncidentLifecycleStatus[] = [
  'New',
  'Acknowledged',
  'Investigating',
  'Mitigating',
  'Resolved',
  'Closed',
];

const SEVERITIES: OpsSeverity[] = ['Critical', 'High', 'Medium', 'Low'];

export function IncidentAssignment({
  incident,
  allIncidents,
  owners,
  onChangeStatus,
  onAssignOwner,
  onChangeSeverity,
  onLinkIncident,
}: IncidentAssignmentProps) {
  const linkCandidates = allIncidents.filter(
    (other) =>
      other.id !== incident.id && !incident.linkedIncidents.includes(other.id)
  );
  const [linkTarget, setLinkTarget] = useState(linkCandidates[0]?.id ?? '');

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            Incident Lifecycle &amp; Governance Controls
          </h4>
          <p className="text-[11px] text-[var(--text-muted)]">
            Transition state along the controlled workflow: New → Acknowledged → Investigating → Mitigating → Resolved → Closed
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(incident.status === 'Resolved' || incident.status === 'Closed') ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onChangeStatus('Investigating')}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reopen Incident</span>
            </Button>
          ) : (
            <Button size="sm" onClick={() => void onChangeStatus('Resolved')}>
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resolve Incident</span>
            </Button>
          )}
        </div>
      </div>

      {/* Lifecycle Stepper */}
      <div className="flex flex-wrap items-center gap-1.5">
        {LIFECYCLE_STEPS.map((step) => {
          const isCurrent = incident.status === step;
          return (
            <button
              key={step}
              type="button"
              onClick={() => void onChangeStatus(step)}
              className={cn(
                'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                isCurrent
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {step}
            </button>
          );
        })}
      </div>

      {/* Owner, Severity, Link Related Incidents */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 pt-1">
        <label className="block space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Assign Owner</span>
          <select
            value={incident.assignedTo}
            onChange={(e) => void onAssignOwner(e.target.value)}
            className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
          >
            {owners.map((owner) => (
              <option key={owner} value={owner}>
                {owner}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Severity Level</span>
          <select
            value={incident.severity}
            onChange={(e) => void onChangeSeverity(e.target.value as OpsSeverity)}
            className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
          >
            {SEVERITIES.map((sev) => (
              <option key={sev} value={sev}>
                {sev}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">
            Link Related Incident
          </span>
          <div className="flex gap-1.5">
            <select
              value={linkTarget}
              onChange={(e) => setLinkTarget(e.target.value)}
              disabled={linkCandidates.length === 0}
              className="h-9 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 text-xs text-[var(--text-primary)] disabled:opacity-50"
            >
              {linkCandidates.length === 0 ? (
                <option value="">All linked</option>
              ) : (
                linkCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} — {c.title}
                  </option>
                ))
              )}
            </select>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!linkTarget || linkCandidates.length === 0}
              onClick={() => void onLinkIncident(linkTarget)}
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Link</span>
            </Button>
          </div>
          {incident.linkedIncidents.length > 0 && (
            <div className="font-mono text-[11px] text-[var(--text-muted)]">
              Linked: {incident.linkedIncidents.join(', ')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
