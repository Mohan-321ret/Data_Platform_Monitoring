import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Workflow } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import type {
  ApprovalRequestItem,
  HealingRecommendation,
  IncidentRecord,
  InvestigationCase,
  RecoveryHistoryEntry,
  RecoveryVerificationRecord,
  StatusVariant,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface OperationalWorkflowProps {
  incident: IncidentRecord;
  investigation?: InvestigationCase;
  recommendations: HealingRecommendation[];
  approvals: ApprovalRequestItem[];
  executions: RecoveryHistoryEntry[];
  verification?: RecoveryVerificationRecord;
}

interface WorkflowStageNode {
  step: number;
  name: string;
  status: 'Completed' | 'In Progress' | 'Pending';
  timestamp: string;
  entity: string;
  details: string;
}

const STAGE_VARIANT: Record<WorkflowStageNode['status'], StatusVariant> = {
  Completed: 'healthy',
  'In Progress': 'info',
  Pending: 'neutral',
};

export function OperationalWorkflow({
  incident,
  investigation,
  recommendations,
  approvals,
  executions,
  verification,
}: OperationalWorkflowProps) {
  const hasRCA = Boolean(investigation);
  const rcaCompleted = investigation?.status === 'Completed';
  const hasPlan = recommendations.length > 0;
  const hasApproved = approvals.some((a) => a.status === 'Approved');
  const hasExecuted = executions.length > 0;
  const hasVerified = verification?.status === 'Verified';
  const isResolved =
    incident.status === 'Resolved' || incident.status === 'Closed';

  const stages: WorkflowStageNode[] = [
    {
      step: 1,
      name: 'Issue Detection',
      status: 'Completed',
      timestamp: incident.createdAt,
      entity: incident.relatedPipeline,
      details: incident.originalAlert,
    },
    {
      step: 2,
      name: 'Incident Creation',
      status: 'Completed',
      timestamp: incident.createdAt,
      entity: incident.id,
      details: `Opened ${incident.severity} incident assigned to ${incident.assignedTo}.`,
    },
    {
      step: 3,
      name: 'Context Collection',
      status: 'Completed',
      timestamp: incident.createdAt,
      entity: incident.relatedResource,
      details: `Collected logs, resource metrics, quality rules, and lineage metadata for ${incident.relatedDataset}.`,
    },
    {
      step: 4,
      name: 'Root Cause Analysis',
      status: rcaCompleted ? 'Completed' : hasRCA ? 'In Progress' : 'Pending',
      timestamp: investigation?.createdAt ?? 'Pending',
      entity: investigation?.id ?? 'RCA Engine',
      details:
        investigation?.primaryRootCause ??
        'Launch simulated 9-stage investigation in RCA Workspace.',
    },
    {
      step: 5,
      name: 'Evidence Correlation',
      status: rcaCompleted ? 'Completed' : hasRCA ? 'In Progress' : 'Pending',
      timestamp: investigation?.createdAt ?? 'Pending',
      entity: `${investigation?.evidence.length ?? 0} signals`,
      details:
        'Unified timeline across execution latency, resource usage, schema drift, and ML predictions.',
    },
    {
      step: 6,
      name: 'Healing Plan Generation',
      status: hasPlan ? 'Completed' : 'Pending',
      timestamp: hasPlan ? '10:17 UTC' : 'Pending',
      entity: `${recommendations.length} options`,
      details:
        recommendations[0]?.actionName ??
        'Generate recovery recommendations in Healing Planner.',
    },
    {
      step: 7,
      name: 'Human Approval',
      status: hasApproved
        ? 'Completed'
        : approvals.some((a) => a.status === 'Pending')
        ? 'In Progress'
        : 'Pending',
      timestamp:
        approvals.find((a) => a.status === 'Approved')?.reviewedAt ?? 'Pending',
      entity: approvals[0]?.id ?? 'Approval Gate',
      details: hasApproved
        ? `Approved by ${approvals.find((a) => a.status === 'Approved')?.reviewedBy ?? 'Engineer'}`
        : 'Awaiting human operator approval before simulated execution.',
    },
    {
      step: 8,
      name: 'Recovery Execution',
      status: hasExecuted ? 'Completed' : hasApproved ? 'In Progress' : 'Pending',
      timestamp: executions[0]?.executionTime ?? 'Pending',
      entity: executions[0]?.id ?? 'Execution Simulator',
      details:
        executions[0]?.result ??
        'Run 7-stage simulated recovery workflow after approval.',
    },
    {
      step: 9,
      name: 'Post-Recovery Verification',
      status: hasVerified
        ? 'Completed'
        : verification
        ? 'In Progress'
        : 'Pending',
      timestamp: verification?.verifiedAt ?? 'Pending',
      entity: verification?.id ?? 'Parity Check',
      details:
        verification?.observedResult ??
        'Compare before-and-after metrics against target SLA thresholds.',
    },
    {
      step: 10,
      name: 'Incident Resolution',
      status: isResolved ? 'Completed' : 'Pending',
      timestamp: isResolved ? incident.updatedAt : 'Pending',
      entity: incident.id,
      details: isResolved
        ? `Incident closed/resolved after verification.`
        : 'Resolve incident once post-recovery verification confirms stability.',
    },
  ];

  const [selectedStep, setSelectedStep] = useState<number>(
    stages.find((s) => s.status !== 'Completed')?.step ?? 10
  );
  const activeStage =
    stages.find((s) => s.step === selectedStep) ?? stages[0];

  return (
    <section
      aria-labelledby="ops-e2e-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h3
            id="ops-e2e-heading"
            className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
          >
            <Workflow className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>End-to-End Incident-to-Recovery Workflow ({incident.id})</span>
          </h3>
          <p className="text-[11px] text-[var(--text-muted)]">
            Click any stage to inspect real-time synchronized status, timestamps, and linked entities across all modules.
          </p>
        </div>
        <span className="font-mono text-xs text-[var(--accent-primary)]">
          {stages.filter((s) => s.status === 'Completed').length} / 10 completed
        </span>
      </div>

      {/* 10-Stage Horizontal Step Flow */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {stages.map((st, idx) => {
          const isSelected = st.step === activeStage.step;
          return (
            <button
              key={st.step}
              type="button"
              onClick={() => setSelectedStep(st.step)}
              className={cn(
                'flex flex-col justify-between rounded-md border p-2.5 text-left transition-colors cursor-pointer',
                isSelected
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 hover:bg-[var(--bg-hover)]/60'
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] font-semibold text-[var(--text-muted)]">
                  0{st.step}
                  {idx < 9 && (
                    <ArrowRight className="ml-1 inline h-2.5 w-2.5" aria-hidden="true" />
                  )}
                </span>
                {st.status === 'Completed' ? (
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-[var(--status-success)]"
                    aria-hidden="true"
                  />
                ) : (
                  <Clock
                    className="h-3.5 w-3.5 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="mt-1.5 font-semibold text-[var(--text-primary)]">
                {st.name}
              </div>
              <div className="mt-1 font-mono text-[10px] text-[var(--text-muted)] truncate">
                {st.entity}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Stage Details */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
            <span className="font-semibold text-[var(--accent-primary)]">
              Stage {activeStage.step}: {activeStage.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeStage.entity}</span>
            <span aria-hidden="true">·</span>
            <span>{activeStage.timestamp}</span>
          </div>
          <p className="text-[var(--text-primary)]">{activeStage.details}</p>
        </div>

        <StatusBadge
          status={STAGE_VARIANT[activeStage.status]}
          label={activeStage.status}
        />
      </div>
    </section>
  );
}
