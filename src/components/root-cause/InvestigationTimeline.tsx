import { CheckCircle2, Circle, Loader2, XCircle } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import type { RCAStageStatus, RCAWorkflowStage, StatusVariant } from '@/src/types';

interface InvestigationTimelineProps {
  stages: RCAWorkflowStage[];
  investigationStatus: 'Running' | 'Completed' | 'Pending Review';
}

const STAGE_VARIANT: Record<RCAStageStatus, StatusVariant> = {
  Pending: 'neutral',
  Running: 'info',
  Completed: 'healthy',
  Failed: 'critical',
};

export function InvestigationTimeline({
  stages,
  investigationStatus,
}: InvestigationTimelineProps) {
  const completedCount = stages.filter((s) => s.status === 'Completed').length;
  const pct = Math.round((completedCount / Math.max(1, stages.length)) * 100);

  return (
    <section
      aria-labelledby="rca-workflow-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h3
            id="rca-workflow-heading"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Simulated Investigation Workflow (9 Stages)
          </h3>
          <p className="text-[11px] text-[var(--text-muted)]">
            Local mock workflow progression — no live AI agent or external telemetry query is running.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent-primary)]">
            {completedCount} / {stages.length} stages ({pct}%)
          </span>
          <StatusBadge
            status={
              investigationStatus === 'Completed'
                ? 'healthy'
                : investigationStatus === 'Running'
                ? 'info'
                : 'warning'
            }
            label={investigationStatus}
          />
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
        <div
          className="h-full bg-[var(--accent-primary)] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Stage List */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3">
        {stages.map((stage) => {
          const Icon =
            stage.status === 'Completed'
              ? CheckCircle2
              : stage.status === 'Running'
              ? Loader2
              : stage.status === 'Failed'
              ? XCircle
              : Circle;

          return (
            <div
              key={stage.id}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      stage.status === 'Completed'
                        ? 'text-[var(--status-success)]'
                        : stage.status === 'Running'
                        ? 'animate-spin text-[var(--accent-primary)]'
                        : stage.status === 'Failed'
                        ? 'text-[var(--status-error)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {stage.stepNumber}. {stage.name}
                  </span>
                </span>
                <StatusBadge status={STAGE_VARIANT[stage.status]} label={stage.status} />
              </div>
              <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
                {stage.summary}
              </p>
              <div className="mt-1.5 font-mono text-[10px] text-[var(--text-muted)]">
                {stage.timestamp}
                {stage.durationSec ? ` · ${stage.durationSec}s` : ''}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
