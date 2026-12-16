import { ArrowLeft, ExternalLink, RefreshCw, Sparkles } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  ApprovalRequestItem,
  HealingRecommendation,
  IncidentLifecycleStatus,
  IncidentRecord,
  InvestigationCase,
  OpsSeverity,
  RecoveryHistoryEntry,
  RecoveryVerificationRecord,
  StatusVariant,
} from '@/src/types';
import { IncidentAssignment } from './IncidentAssignment';
import { IncidentTimeline } from './IncidentTimeline';

interface IncidentDetailsProps {
  incident: IncidentRecord;
  allIncidents: IncidentRecord[];
  owners: string[];
  investigation?: InvestigationCase;
  recommendations: HealingRecommendation[];
  approvals: ApprovalRequestItem[];
  executions: RecoveryHistoryEntry[];
  verification?: RecoveryVerificationRecord;
  onBack: () => void;
  onChangeStatus: (status: IncidentLifecycleStatus) => Promise<void>;
  onAssignOwner: (owner: string) => Promise<void>;
  onChangeSeverity: (severity: OpsSeverity) => Promise<void>;
  onLinkIncident: (targetId: string) => Promise<void>;
  onAddComment: (text: string, kind: 'Comment' | 'Note') => Promise<void>;
  onNavigateRCA: (incidentId: string) => void;
  onNavigateRecovery: (incidentId: string) => void;
}

const SEVERITY_VARIANT: Record<OpsSeverity, StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const LIFECYCLE_VARIANT: Record<IncidentLifecycleStatus, StatusVariant> = {
  New: 'critical',
  Acknowledged: 'warning',
  Investigating: 'info',
  Mitigating: 'warning',
  Resolved: 'healthy',
  Closed: 'neutral',
};

export function IncidentDetails({
  incident,
  allIncidents,
  owners,
  investigation,
  recommendations,
  approvals,
  executions,
  verification,
  onBack,
  onChangeStatus,
  onAssignOwner,
  onChangeSeverity,
  onLinkIncident,
  onAddComment,
  onNavigateRCA,
  onNavigateRecovery,
}: IncidentDetailsProps) {
  return (
    <section aria-labelledby="inc-details-title" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Incident List</span>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigateRCA(incident.id)}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open RCA Workspace</span>
          </Button>
          <Button size="sm" onClick={() => onNavigateRecovery(incident.id)}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Recovery &amp; Self-Healing</span>
          </Button>
        </div>
      </div>

      {/* 1. Incident Information */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--accent-primary)]">
                {incident.id}
              </span>
              <span aria-hidden="true">·</span>
              <span>{incident.category}</span>
              <span aria-hidden="true">·</span>
              <span>Created {incident.createdAt}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {incident.updatedAt}</span>
            </div>
            <h2
              id="inc-details-title"
              className="text-lg font-semibold text-[var(--text-primary)]"
            >
              {incident.title}
            </h2>
            <p className="max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)]">
              {incident.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge
              status={SEVERITY_VARIANT[incident.severity]}
              label={incident.severity}
            />
            <StatusBadge
              status={LIFECYCLE_VARIANT[incident.status]}
              label={incident.status}
            />
          </div>
        </div>

        {/* 2. Related Components */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <div className="text-[var(--text-muted)]">Pipeline</div>
            <div className="mt-0.5 font-mono font-semibold text-[var(--text-primary)]">
              {incident.relatedPipeline}
            </div>
          </div>
          <div>
            <div className="text-[var(--text-muted)]">Dataset</div>
            <div className="mt-0.5 font-mono text-[var(--text-primary)]">
              {incident.relatedDataset}
            </div>
          </div>
          <div>
            <div className="text-[var(--text-muted)]">Infrastructure Resource</div>
            <div className="mt-0.5 font-mono text-[var(--text-primary)]">
              {incident.relatedResource}
            </div>
          </div>
          <div>
            <div className="text-[var(--text-muted)]">Source System</div>
            <div className="mt-0.5 text-[var(--text-primary)]">
              {incident.sourceSystem}
            </div>
          </div>
          <div>
            <div className="text-[var(--text-muted)]">Downstream Consumers</div>
            <div className="mt-0.5 text-[var(--text-primary)]">
              {incident.downstreamConsumers.join(', ')}
            </div>
          </div>
        </div>
      </div>

      {/* Lifecycle Controls */}
      <IncidentAssignment
        incident={incident}
        allIncidents={allIncidents}
        owners={owners}
        onChangeStatus={onChangeStatus}
        onAssignOwner={onAssignOwner}
        onChangeSeverity={onChangeSeverity}
        onLinkIncident={onLinkIncident}
      />

      {/* 3. Incident Evidence, 4. Investigation, 5. Resolution */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 text-xs">
        {/* Incident Evidence */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Incident Evidence
          </h3>
          <div>
            <div className="font-medium text-[var(--text-muted)]">Logs</div>
            <ul className="mt-1 space-y-1 font-mono text-[11px] text-[var(--text-secondary)]">
              {incident.evidenceSummary.logs.map((l) => (
                <li key={l}>• {l}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-medium text-[var(--text-muted)]">
              Resource Metrics &amp; Predictive Signal
            </div>
            <ul className="mt-1 space-y-1 text-[11px] text-[var(--text-secondary)]">
              {incident.evidenceSummary.resourceMetrics.map((m) => (
                <li key={m}>• {m}</li>
              ))}
              <li>• {incident.predictiveSignal}</li>
            </ul>
          </div>
          <div>
            <div className="font-medium text-[var(--text-muted)]">
              Quality, Schema &amp; Lineage
            </div>
            <ul className="mt-1 space-y-1 text-[11px] text-[var(--text-secondary)]">
              {incident.evidenceSummary.qualityFailures.map((q) => (
                <li key={q}>• {q}</li>
              ))}
              {incident.evidenceSummary.schemaDriftEvents.map((s) => (
                <li key={s}>• {s}</li>
              ))}
              {incident.evidenceSummary.lineageDependencies.map((d) => (
                <li key={d} className="font-mono">
                  • {d}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Investigation Summary */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Root Cause Investigation
            </h3>
            <button
              type="button"
              onClick={() => onNavigateRCA(incident.id)}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              <span>Inspect</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          {investigation ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[var(--accent-primary)]">
                  {investigation.id} ({investigation.status})
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {investigation.overallConfidencePct}% Confidence
                </span>
              </div>
              <p className="text-[var(--text-primary)]">
                {investigation.primaryRootCause}
              </p>
              <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
                {investigation.findings.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 px-2.5 py-1.5"
                  >
                    <span className="truncate font-medium text-[var(--text-primary)]">
                      {f.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--accent-primary)]">
                      {f.confidencePct}% · {f.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[var(--text-muted)]">
              {incident.rootCauseSummary ??
                'No formal RCA case opened yet. Launch Root Cause Analysis to correlate signals.'}
            </p>
          )}
        </div>

        {/* Resolution & Self-Healing Summary */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Resolution &amp; Controlled Healing
            </h3>
            <button
              type="button"
              onClick={() => onNavigateRecovery(incident.id)}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              <span>Recovery</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="font-medium text-[var(--text-muted)]">
              Suggested &amp; Approved Actions ({recommendations.length})
            </div>
            {recommendations.length === 0 ? (
              <p className="text-[var(--text-muted)]">
                No healing recommendations staged yet.
              </p>
            ) : (
              <div className="space-y-1.5">
                {recommendations.slice(0, 3).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 px-2.5 py-1.5"
                  >
                    <span className="truncate text-[var(--text-primary)]">
                      {rec.actionName}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--accent-primary)]">
                      {rec.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-2">
            <div className="font-medium text-[var(--text-muted)]">
              Approval Queue ({approvals.length}) &amp; Executions ({executions.length})
            </div>
            {verification ? (
              <div className="mt-1.5 rounded border border-emerald-500/30 bg-emerald-500/10 p-2 text-emerald-300">
                Verification {verification.id}: {verification.status} —{' '}
                {verification.observedResult}
              </div>
            ) : (
              <p className="mt-1 text-[var(--text-muted)]">
                Pending simulated recovery execution and verification.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Activity Timeline & Comments */}
      <IncidentTimeline
        timeline={incident.timeline}
        comments={incident.comments}
        onAddComment={onAddComment}
      />
    </section>
  );
}
