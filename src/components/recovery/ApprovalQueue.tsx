import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, ShieldCheck, XCircle } from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  ReusableModal,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type {
  ApprovalRequestItem,
  ApprovalStatus,
  FilterOption,
  RecoveryRiskLevel,
  StatusVariant,
  TableColumn,
} from '@/src/types';
import { ApprovalDetails } from './ApprovalDetails';

interface ApprovalQueueProps {
  approvals: ApprovalRequestItem[];
  onApprove: (approvalId: string) => Promise<void>;
  onReject: (approvalId: string, reason: string) => Promise<void>;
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

export function ApprovalQueue({
  approvals,
  onApprove,
  onReject,
}: ApprovalQueueProps) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewingRequest, setViewingRequest] =
    useState<ApprovalRequestItem | null>(null);
  const [rejectingRequest, setRejectingRequest] =
    useState<ApprovalRequestItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All Requests', count: approvals.length },
    { value: 'Pending', label: 'Pending', count: approvals.filter((a) => a.status === 'Pending').length },
    { value: 'Approved', label: 'Approved', count: approvals.filter((a) => a.status === 'Approved').length },
    { value: 'Rejected', label: 'Rejected', count: approvals.filter((a) => a.status === 'Rejected').length },
    { value: 'Expired', label: 'Expired', count: approvals.filter((a) => a.status === 'Expired').length },
  ];

  const filtered = useMemo(
    () =>
      approvals.filter((a) =>
        statusFilter === 'all' ? true : a.status === statusFilter
      ),
    [approvals, statusFilter]
  );

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingRequest) return;
    await onReject(rejectingRequest.id, rejectReason);
    setRejectingRequest(null);
    setRejectReason('');
  };

  const columns: TableColumn<ApprovalRequestItem>[] = [
    {
      key: 'id',
      header: 'Approval ID',
      sortable: true,
      sortAccessor: (row) => row.id,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
          {row.id}
        </span>
      ),
    },
    {
      key: 'incidentId',
      header: 'Incident',
      sortable: true,
      sortAccessor: (row) => row.incidentId,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
          {row.incidentId}
        </span>
      ),
    },
    {
      key: 'recoveryAction',
      header: 'Recovery Action & Expected Impact',
      render: (row) => (
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">
            {row.recoveryAction}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {row.expectedImpact}
          </div>
        </div>
      ),
    },
    {
      key: 'riskLevel',
      header: 'Risk',
      sortable: true,
      sortAccessor: (row) => row.riskLevel,
      render: (row) => (
        <StatusBadge status={RISK_VARIANT[row.riskLevel]} label={row.riskLevel} />
      ),
    },
    {
      key: 'requestedBy',
      header: 'Requested By',
      render: (row) => (
        <div className="text-xs">
          <div className="text-[var(--text-primary)]">{row.requestedBy}</div>
          <div className="font-mono text-[11px] text-[var(--text-muted)]">
            {row.requestedAt}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Approval Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={APPROVAL_VARIANT[row.status]} label={row.status} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewingRequest(row)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Request</span>
          </Button>
          {row.status === 'Pending' && (
            <>
              <Button size="sm" onClick={() => void onApprove(row.id)}>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Approve</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRejectingRequest(row)}
              >
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reject</span>
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="rec-approvals-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="rec-approvals-heading"
            className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
          >
            <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Human-in-the-Loop Approval Queue</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Every recovery action requiring governance approval must be explicitly approved before simulated execution is unlocked.
          </p>
        </div>

        <FilterDropdown
          label="Status"
          options={statusOptions}
          selectedValue={statusFilter}
          onSelect={setStatusFilter}
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.id}
        emptyTitle="No approval requests in queue"
        emptyDescription="Request approval from the Healing Planner or Recovery Catalog."
      />

      <ApprovalDetails
        request={viewingRequest}
        onClose={() => setViewingRequest(null)}
        onApprove={onApprove}
        onOpenReject={setRejectingRequest}
      />

      <ReusableModal
        open={Boolean(rejectingRequest)}
        onOpenChange={(open) => {
          if (!open) setRejectingRequest(null);
        }}
        title={
          rejectingRequest
            ? `Reject Recovery Request ${rejectingRequest.id}`
            : 'Reject Request'
        }
        description="Provide a governance reason. Rejected actions are permanently blocked from simulated execution."
      >
        <form onSubmit={(e) => void handleConfirmReject(e)} className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">
              Rejection Reason
            </span>
            <Input
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Wait for upstream ERP vendor fix first..."
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectingRequest(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Confirm Rejection</Button>
          </div>
        </form>
      </ReusableModal>
    </section>
  );
}
