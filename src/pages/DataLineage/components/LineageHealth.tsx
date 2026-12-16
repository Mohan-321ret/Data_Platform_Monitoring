import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  GitFork,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { DataTable, ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  LineageHealthIssue,
  LineageHealthIssueStatus,
  LineageHealthSummary,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface LineageHealthProps {
  summary: LineageHealthSummary;
  issues: LineageHealthIssue[];
  onInspectAffectedLineage: (nodeId: string) => void;
  onUpdateIssueStatus: (
    issueId: string,
    status: LineageHealthIssueStatus
  ) => Promise<void>;
}

const SEVERITY_VARIANT: Record<LineageHealthIssue['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
};

const ISSUE_STATUS_VARIANT: Record<LineageHealthIssueStatus, StatusVariant> = {
  Open: 'warning',
  Reviewed: 'healthy',
  'Incident Created': 'critical',
};

export function LineageHealth({
  summary,
  issues,
  onInspectAffectedLineage,
  onUpdateIssueStatus,
}: LineageHealthProps) {
  const [selectedIssue, setSelectedIssue] = useState<LineageHealthIssue | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (
    issueId: string,
    nextStatus: LineageHealthIssueStatus
  ) => {
    setUpdatingId(issueId);
    try {
      await onUpdateIssueStatus(issueId, nextStatus);
      if (selectedIssue?.id === issueId) {
        setSelectedIssue((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const summaryCards: Array<{
    label: string;
    value: number;
    toneClass: string;
  }> = [
    {
      label: 'Total Relationships',
      value: summary.totalRelationships,
      toneClass: 'text-[var(--text-primary)]',
    },
    {
      label: 'Healthy Dependencies',
      value: summary.healthyDependencies,
      toneClass: 'text-[var(--status-success)]',
    },
    {
      label: 'Broken Dependencies',
      value: summary.brokenDependencies,
      toneClass: 'text-[var(--status-error)]',
    },
    {
      label: 'Orphan Datasets',
      value: summary.orphanDatasets,
      toneClass: 'text-[var(--status-warning)]',
    },
    {
      label: 'Untracked Datasets',
      value: summary.untrackedDatasets,
      toneClass: 'text-[var(--status-warning)]',
    },
    {
      label: 'Missing Relationships',
      value: summary.missingRelationships,
      toneClass: 'text-[var(--status-error)]',
    },
  ];

  const columns: TableColumn<LineageHealthIssue>[] = [
    {
      key: 'id',
      header: 'Issue ID',
      sortable: true,
      sortAccessor: (row) => row.id,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
          {row.id}
        </span>
      ),
    },
    {
      key: 'issueType',
      header: 'Issue Category',
      sortable: true,
      sortAccessor: (row) => row.issueType,
      render: (row) => (
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">
            {row.title}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">{row.issueType}</div>
        </div>
      ),
    },
    {
      key: 'affectedObject',
      header: 'Affected Object',
      sortable: true,
      sortAccessor: (row) => row.affectedObject,
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-primary)]">
          {row.affectedObject}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      sortAccessor: (row) => row.severity,
      render: (row) => (
        <StatusBadge status={SEVERITY_VARIANT[row.severity]} label={row.severity} />
      ),
    },
    {
      key: 'detectedAt',
      header: 'Detected',
      sortable: true,
      sortAccessor: (row) => row.detectedAt,
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {row.detectedAt}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <StatusBadge status={ISSUE_STATUS_VARIANT[row.status]} label={row.status} />
          {row.linkedIncidentId && (
            <span className="font-mono text-[10px] text-[var(--text-muted)]">
              {row.linkedIncidentId}
            </span>
          )}
        </div>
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
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIssue(row);
            }}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Issue</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onInspectAffectedLineage(row.nodeId);
            }}
          >
            <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inspect Lineage</span>
          </Button>
          {row.status === 'Open' && (
            <>
              <Button
                variant="outline"
                size="sm"
                disabled={updatingId === row.id}
                onClick={(e) => {
                  e.stopPropagation();
                  void handleStatusChange(row.id, 'Incident Created');
                }}
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Create Incident</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={updatingId === row.id}
                onClick={(e) => {
                  e.stopPropagation();
                  void handleStatusChange(row.id, 'Reviewed');
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark Reviewed</span>
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="dl-health-heading" className="space-y-4">
      <div>
        <h2
          id="dl-health-heading"
          className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
        >
          <AlertTriangle className="h-4 w-4 text-[var(--status-warning)]" aria-hidden="true" />
          <span>Data Lineage Health Monitoring</span>
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Detect broken dependency links, orphan datasets without upstream producers, and unmapped schema changes.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Simulated lineage integrity checks: {summary.healthyDependencies} healthy edges verified against mock metadata; {issues.filter((i) => i.status === 'Open').length} active structural alerts queued for triage.
        </span>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
          >
            <div className="text-[var(--text-muted)]">{card.label}</div>
            <div className={`mt-1 font-mono text-xl font-semibold tabular-nums ${card.toneClass}`}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={issues}
        rowKey={(row) => row.id}
        emptyTitle="No lineage integrity issues"
        emptyDescription="All upstream and downstream relationships are verified."
      />

      {/* Issue Details Modal */}
      <ReusableModal
        open={Boolean(selectedIssue)}
        onOpenChange={(open) => {
          if (!open) setSelectedIssue(null);
        }}
        title={selectedIssue ? `${selectedIssue.id} — ${selectedIssue.title}` : 'Lineage Issue'}
        description={selectedIssue?.issueType}
        footer={
          selectedIssue && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  const target = selectedIssue.nodeId;
                  setSelectedIssue(null);
                  onInspectAffectedLineage(target);
                }}
              >
                Inspect Affected Lineage
              </Button>
              {selectedIssue.status === 'Open' && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => void handleStatusChange(selectedIssue.id, 'Reviewed')}
                  >
                    Mark Reviewed
                  </Button>
                  <Button
                    onClick={() =>
                      void handleStatusChange(selectedIssue.id, 'Incident Created')
                    }
                  >
                    Create Incident
                  </Button>
                </>
              )}
              <Button variant="ghost" onClick={() => setSelectedIssue(null)}>
                Close
              </Button>
            </div>
          )
        }
      >
        {selectedIssue && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2">
              <div className="flex items-center gap-2">
                <StatusBadge
                  status={SEVERITY_VARIANT[selectedIssue.severity]}
                  label={selectedIssue.severity}
                />
                <StatusBadge
                  status={ISSUE_STATUS_VARIANT[selectedIssue.status]}
                  label={selectedIssue.status}
                />
              </div>
              <span className="font-mono text-[var(--text-muted)]">
                Detected {selectedIssue.detectedAt}
              </span>
            </div>

            <div className="rounded-md border border-[var(--border-subtle)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">Affected Object</div>
              <div className="mt-0.5 font-mono font-semibold text-[var(--text-primary)]">
                {selectedIssue.affectedObject}
              </div>
            </div>

            <div className="rounded-md border border-[var(--border-subtle)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">Diagnostic Detail</div>
              <p className="mt-1 text-[var(--text-secondary)]">{selectedIssue.description}</p>
            </div>

            {selectedIssue.linkedIncidentId && (
              <div className="rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 font-mono text-rose-300">
                Linked simulated incident: {selectedIssue.linkedIncidentId}
              </div>
            )}
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
