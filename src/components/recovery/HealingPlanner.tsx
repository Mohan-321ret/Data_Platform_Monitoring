import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Play,
  Send,
  Settings2,
  XCircle,
} from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  ReusableModal,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type {
  FilterOption,
  HealingActionStatus,
  HealingRecommendation,
  RecoveryRiskLevel,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface HealingPlannerProps {
  recommendations: HealingRecommendation[];
  incidentFilter: string;
  onChangeIncidentFilter: (val: string) => void;
  onRequestApproval: (healingId: string) => Promise<void>;
  onUpdateParameters: (
    healingId: string,
    params: Record<string, string>
  ) => Promise<void>;
  onOpenExecute: (rec: HealingRecommendation) => void;
  onNavigateToApprovals: () => void;
}

const RISK_VARIANT: Record<RecoveryRiskLevel, StatusVariant> = {
  Low: 'info',
  Medium: 'warning',
  High: 'critical',
};

const STATUS_VARIANT: Record<HealingActionStatus, StatusVariant> = {
  Suggested: 'neutral',
  'Pending Approval': 'warning',
  Approved: 'healthy',
  Rejected: 'critical',
  Executing: 'info',
  Completed: 'healthy',
  Failed: 'critical',
};

export function HealingPlanner({
  recommendations,
  incidentFilter,
  onChangeIncidentFilter,
  onRequestApproval,
  onUpdateParameters,
  onOpenExecute,
  onNavigateToApprovals,
}: HealingPlannerProps) {
  const [inspectRec, setInspectRec] = useState<HealingRecommendation | null>(null);
  const [editingRec, setEditingRec] = useState<HealingRecommendation | null>(null);
  const [draftParams, setDraftParams] = useState<Record<string, string>>({});

  const incidentOptions: FilterOption[] = useMemo(() => {
    const ids = Array.from(new Set(recommendations.map((r) => r.incidentId)));
    return [
      { value: 'all', label: 'All Incidents', count: recommendations.length },
      ...ids.map((id) => ({
        value: id,
        label: id,
        count: recommendations.filter((r) => r.incidentId === id).length,
      })),
    ];
  }, [recommendations]);

  const filtered = useMemo(
    () =>
      recommendations.filter((r) =>
        incidentFilter === 'all' ? true : r.incidentId === incidentFilter
      ),
    [recommendations, incidentFilter]
  );

  const openEditModal = (rec: HealingRecommendation) => {
    setEditingRec(rec);
    setDraftParams({ ...rec.parameters });
  };

  const handleSaveParams = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRec) return;
    await onUpdateParameters(editingRec.id, draftParams);
    setEditingRec(null);
  };

  const columns: TableColumn<HealingRecommendation>[] = [
    {
      key: 'actionName',
      header: 'Action Name & Benefit',
      sortable: true,
      sortAccessor: (row) => row.actionName,
      render: (row) => (
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">
            {row.actionName}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {row.expectedBenefit}
          </div>
        </div>
      ),
    },
    {
      key: 'incidentId',
      header: 'Incident & Root Cause',
      sortable: true,
      sortAccessor: (row) => row.incidentId,
      render: (row) => (
        <div className="max-w-[230px]">
          <div className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
            {row.incidentId}
          </div>
          <div className="truncate text-[11px] text-[var(--text-muted)]" title={row.rootCause}>
            {row.rootCause}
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
      key: 'estimatedRecoveryTime',
      header: 'Est. Time',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {row.estimatedRecoveryTime}
        </span>
      ),
    },
    {
      key: 'requiresApproval',
      header: 'Approval Policy',
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {row.requiresApproval ? 'Human Required' : 'Auto-Eligible'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={STATUS_VARIANT[row.status]} label={row.status} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => {
        const canExecute =
          row.status === 'Approved' ||
          (!row.requiresApproval && row.status === 'Suggested');
        return (
          <div className="flex flex-wrap items-center justify-end gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInspectRec(row)}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Impact</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => openEditModal(row)}
            >
              <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit</span>
            </Button>
            {row.status === 'Suggested' && row.requiresApproval && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void onRequestApproval(row.id)}
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Request Approval</span>
              </Button>
            )}
            {row.status === 'Pending Approval' && (
              <Button
                variant="outline"
                size="sm"
                onClick={onNavigateToApprovals}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Review Queue</span>
              </Button>
            )}
            {row.status === 'Rejected' && (
              <span className="inline-flex items-center gap-1 px-2 text-[11px] text-[var(--status-error)]">
                <XCircle className="h-3 w-3" aria-hidden="true" />
                Blocked
              </span>
            )}
            {canExecute && (
              <Button size="sm" onClick={() => onOpenExecute(row)}>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Execute</span>
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <section aria-labelledby="rec-planner-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="rec-planner-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Healing Planner — Controlled Corrective Recommendations
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Recommended actions synthesized from RCA findings. Actions requiring approval remain locked from simulated execution until approved by an operator.
          </p>
        </div>

        <FilterDropdown
          label="Incident"
          options={incidentOptions}
          selectedValue={incidentFilter}
          onSelect={onChangeIncidentFilter}
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.id}
        emptyTitle="No healing recommendations for this incident"
        emptyDescription="Select an action from the Recovery Action Catalog to stage a controlled healing plan."
      />

      {/* View Expected Impact Modal */}
      <ReusableModal
        open={Boolean(inspectRec)}
        onOpenChange={(open) => {
          if (!open) setInspectRec(null);
        }}
        title={inspectRec ? `${inspectRec.id} — ${inspectRec.actionName}` : 'Impact'}
        description={inspectRec ? `Incident ${inspectRec.incidentId}` : undefined}
        footer={<Button onClick={() => setInspectRec(null)}>Close</Button>}
      >
        {inspectRec && (
          <div className="space-y-3 text-xs">
            <div className="rounded-md border border-[var(--border-subtle)] p-3">
              <div className="text-[var(--text-muted)]">Root Cause Addressed</div>
              <div className="mt-0.5 font-medium text-[var(--text-primary)]">
                {inspectRec.rootCause}
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] p-3">
              <div className="text-[var(--text-muted)]">Expected Operational Impact</div>
              <div className="mt-0.5 text-[var(--text-primary)]">
                {inspectRec.expectedImpactSummary}
              </div>
              <div className="mt-1 font-mono text-[var(--status-success)]">
                Expected Benefit: {inspectRec.expectedBenefit}
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] p-3">
              <div className="mb-1.5 font-semibold text-[var(--text-primary)]">
                Configured Action Parameters
              </div>
              <div className="space-y-1 font-mono text-[11px]">
                {Object.entries(inspectRec.parameters).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">{k}</span>
                    <span className="text-[var(--text-primary)]">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </ReusableModal>

      {/* Edit Parameters Modal */}
      <ReusableModal
        open={Boolean(editingRec)}
        onOpenChange={(open) => {
          if (!open) setEditingRec(null);
        }}
        title={editingRec ? `Edit Parameters — ${editingRec.actionName}` : 'Edit Parameters'}
        description="Customize simulated execution parameters before requesting approval or running recovery."
      >
        <form onSubmit={(e) => void handleSaveParams(e)} className="space-y-3 text-xs">
          {Object.entries(draftParams).map(([key, val]) => (
            <label key={key} className="block space-y-1">
              <span className="font-mono font-medium text-[var(--text-secondary)]">
                {key}
              </span>
              <Input
                value={val}
                onChange={(e) =>
                  setDraftParams((prev) => ({ ...prev, [key]: e.target.value }))
                }
              />
            </label>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingRec(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Parameters</Button>
          </div>
        </form>
      </ReusableModal>
    </section>
  );
}
