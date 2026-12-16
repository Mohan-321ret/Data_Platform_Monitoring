import { useState } from 'react';
import { Check, CheckCircle2, Eye, Info, ShieldAlert } from 'lucide-react';
import { ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  BottleneckStatus,
  ResourceBottleneck,
  StatusVariant,
} from '@/src/types';

interface BottleneckDetectionProps {
  bottlenecks: ResourceBottleneck[];
  onUpdateStatus: (id: string, status: BottleneckStatus) => Promise<void>;
}

const SEVERITY_VARIANT: Record<ResourceBottleneck['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const STATUS_VARIANT: Record<BottleneckStatus, StatusVariant> = {
  Open: 'critical',
  Acknowledged: 'warning',
  'Incident Created': 'info',
  Resolved: 'healthy',
};

export function BottleneckDetection({
  bottlenecks,
  onUpdateStatus,
}: BottleneckDetectionProps) {
  const [selected, setSelected] = useState<ResourceBottleneck | null>(null);

  return (
    <section aria-labelledby="ri-bottlenecks-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="ri-bottlenecks-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Resource Bottleneck Detection
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Detected saturation hotspots and recommended engineering mitigations (recommendations only; no automatic infrastructure changes are executed).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {bottlenecks.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
                      {item.id}
                    </span>
                    <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                      {item.resourceType}
                    </span>
                    <StatusBadge status={SEVERITY_VARIANT[item.severity]} label={item.severity} />
                    <StatusBadge status={STATUS_VARIANT[item.status]} label={item.status} />
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Affected: <span className="font-medium text-[var(--text-primary)]">{item.affectedPipelineOrService}</span>
                  </div>
                </div>

                {item.linkedIncidentId && (
                  <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                    {item.linkedIncidentId}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-2.5 font-mono text-xs">
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">Observed Value</div>
                  <div className="font-semibold text-[var(--status-error)]">{item.observedValue}</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">Expected Range</div>
                  <div className="text-[var(--text-primary)]">{item.expectedRange}</div>
                </div>
              </div>

              <div className="text-xs">
                <div className="font-semibold text-[var(--text-secondary)]">Recommended Actions:</div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[var(--text-muted)]">
                  {item.suggestedActions.slice(0, 2).map((act) => (
                    <li key={act}>{act}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-1.5 border-t border-[var(--border-subtle)] pt-3">
              <Button variant="ghost" size="sm" onClick={() => setSelected(item)}>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Details</span>
              </Button>
              {item.status === 'Open' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void onUpdateStatus(item.id, 'Acknowledged')}
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>Acknowledge</span>
                </Button>
              )}
              {item.status !== 'Incident Created' && item.status !== 'Resolved' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void onUpdateStatus(item.id, 'Incident Created')}
                >
                  <ShieldAlert className="h-3 w-3 text-[var(--status-error)]" aria-hidden="true" />
                  <span>Create Incident</span>
                </Button>
              )}
              {item.status !== 'Resolved' && (
                <Button
                  size="sm"
                  onClick={() => void onUpdateStatus(item.id, 'Resolved')}
                >
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>Mark Resolved</span>
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <ReusableModal
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        title={selected ? `${selected.id}: ${selected.title}` : 'Bottleneck Details'}
        description={selected ? `${selected.resourceType} • ${selected.affectedPipelineOrService}` : undefined}
        maxWidthClass="max-w-lg"
        footer={
          <Button size="sm" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected && (
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2.5 text-[var(--text-secondary)]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                Suggested mitigations are advisory recommendations for operators; no infrastructure changes are executed automatically.
              </span>
            </div>
            <div>
              <div className="font-semibold text-[var(--text-secondary)]">Possible Impact</div>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-[var(--text-primary)]">
                {selected.possibleImpacts.map((imp) => (
                  <li key={imp}>{imp}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-semibold text-[var(--text-secondary)]">Suggested Actions</div>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-[var(--text-primary)]">
                {selected.suggestedActions.map((act) => (
                  <li key={act}>{act}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
