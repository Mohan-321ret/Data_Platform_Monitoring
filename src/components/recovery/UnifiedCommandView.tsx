import { ExternalLink, Layers } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  ApprovalRequestItem,
  HealingRecommendation,
  IncidentRecord,
  InvestigationCase,
  RecoveryVerificationRecord,
} from '@/src/types';

interface UnifiedCommandViewProps {
  incident: IncidentRecord;
  investigation?: InvestigationCase;
  recommendations: HealingRecommendation[];
  approvals: ApprovalRequestItem[];
  verification?: RecoveryVerificationRecord;
  onNavigate: (path: string) => void;
}

export function UnifiedCommandView({
  incident,
  investigation,
  recommendations,
  approvals,
  verification,
  onNavigate,
}: UnifiedCommandViewProps) {
  const approvedCount = approvals.filter((a) => a.status === 'Approved').length;
  const pendingCount = approvals.filter((a) => a.status === 'Pending').length;

  const cards = [
    {
      title: 'Original Alert & Pipeline',
      detail: `${incident.originalAlert}`,
      meta: `${incident.relatedPipeline} · ${incident.sourceSystem}`,
      path: '/pipeline-observability',
    },
    {
      title: 'Affected Datasets & Lineage',
      detail: incident.evidenceSummary.lineageDependencies[0] ?? incident.relatedDataset,
      meta: `Consumers: ${incident.downstreamConsumers.join(', ')}`,
      path: '/data-lineage',
    },
    {
      title: 'Infrastructure & Resource Metrics',
      detail: incident.evidenceSummary.resourceMetrics.join(' | '),
      meta: `Resource: ${incident.relatedResource}`,
      path: '/resource-intelligence',
    },
    {
      title: 'Predictive ML Intelligence',
      detail: incident.predictiveSignal,
      meta: 'Adaptive Failure & Anomaly Baseline',
      path: '/ai-intelligence',
    },
    {
      title: 'Root Cause Findings',
      detail:
        investigation?.primaryRootCause ??
        incident.rootCauseSummary ??
        'Pending RCA correlation',
      meta: `Confidence: ${investigation?.overallConfidencePct ?? incident.confidencePct ?? 85}% (Simulated)`,
      path: `/root-cause-analysis?incident=${encodeURIComponent(incident.id)}`,
    },
    {
      title: 'Healing, Approval & Verification',
      detail: verification
        ? `${verification.status}: ${verification.observedResult}`
        : `${recommendations.length} recommendations · ${approvedCount} approved, ${pendingCount} pending approval`,
      meta: `Incident State: ${incident.status}`,
      path: `/recovery?incident=${encodeURIComponent(incident.id)}`,
    },
  ];

  return (
    <section
      aria-labelledby="unified-command-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h3
            id="unified-command-heading"
            className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
          >
            <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Unified Operational Command View — {incident.id}</span>
          </h3>
          <p className="text-[11px] text-[var(--text-muted)]">
            Cross-platform correlation uniting observability, data quality, lineage, ML forecasts, root cause findings, approvals, and verification.
          </p>
        </div>

        <StatusBadge status="info" label={`${incident.severity} · ${incident.status}`} />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.title}
            className="flex flex-col justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-3.5"
          >
            <div className="space-y-1.5">
              <div className="font-semibold text-[var(--text-primary)]">
                {card.title}
              </div>
              <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                {card.detail}
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
              <span className="truncate font-mono text-[10px] text-[var(--text-muted)]">
                {card.meta}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate(card.path)}
              >
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                <span>Open</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
