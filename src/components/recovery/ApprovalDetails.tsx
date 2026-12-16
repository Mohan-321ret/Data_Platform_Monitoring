import { CheckCircle2, XCircle } from 'lucide-react';
import { ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  ApprovalRequestItem,
  ApprovalStatus,
  RecoveryRiskLevel,
  StatusVariant,
} from '@/src/types';

interface ApprovalDetailsProps {
  request: ApprovalRequestItem | null;
  onClose: () => void;
  onApprove: (id: string) => Promise<void>;
  onOpenReject: (request: ApprovalRequestItem) => void;
}

const APPROVAL_VARIANT: Record<ApprovalStatus, StatusVariant> = {
  Pending: 'warning',
  Approved: 'healthy',
  Rejected: 'critical',
  Expired: 'neutral',
};

const RISK_VARIANT: Record<RecoveryRiskLevel, StatusVariant> = {
  Low: 'info',
  Medium: 'warning',
  High: 'critical',
};

export function ApprovalDetails({
  request,
  onClose,
  onApprove,
  onOpenReject,
}: ApprovalDetailsProps) {
  return (
    <ReusableModal
      open={Boolean(request)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={request ? `${request.id} — Approval Request Details` : 'Approval Request'}
      description={request ? `Linked Incident: ${request.incidentId}` : undefined}
      maxWidthClass="max-w-xl"
      footer={
        request && (
          <div className="flex items-center gap-2">
            {request.status === 'Pending' && (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    onClose();
                    onOpenReject(request);
                  }}
                >
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reject</span>
                </Button>
                <Button
                  onClick={() => {
                    const id = request.id;
                    onClose();
                    void onApprove(id);
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Approve Recovery</span>
                </Button>
              </>
            )}
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>
        )
      }
    >
      {request && (
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2">
            <StatusBadge status={RISK_VARIANT[request.riskLevel]} label={`${request.riskLevel} Risk`} />
            <StatusBadge status={APPROVAL_VARIANT[request.status]} label={request.status} />
          </div>

          <div className="rounded-md border border-[var(--border-subtle)] p-3 space-y-1.5">
            <div className="text-[var(--text-muted)]">Recovery Action</div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              {request.recoveryAction}
            </div>
          </div>

          <div className="rounded-md border border-[var(--border-subtle)] p-3 space-y-1.5">
            <div className="text-[var(--text-muted)]">Root Cause</div>
            <div className="text-[var(--text-primary)]">{request.rootCause}</div>
          </div>

          <div className="rounded-md border border-[var(--border-subtle)] p-3 space-y-1.5">
            <div className="text-[var(--text-muted)]">Expected Impact</div>
            <div className="text-[var(--text-primary)]">{request.expectedImpact}</div>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono text-[11px]">
            <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Requested By</div>
              <div className="mt-0.5 text-[var(--text-primary)]">{request.requestedBy}</div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Requested At</div>
              <div className="mt-0.5 text-[var(--text-primary)]">{request.requestedAt}</div>
            </div>
          </div>

          {request.reviewedBy && (
            <div className="rounded-md border border-[var(--border-subtle)] p-2.5 font-mono text-[11px]">
              Reviewed by {request.reviewedBy} at {request.reviewedAt}
              {request.rejectionReason && (
                <div className="mt-1 text-[var(--status-error)]">
                  Reason: {request.rejectionReason}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </ReusableModal>
  );
}
