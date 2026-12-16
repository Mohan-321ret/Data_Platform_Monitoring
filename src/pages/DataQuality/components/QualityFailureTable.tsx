import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Search, UserPlus } from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FailureWorkflowStatus,
  FilterOption,
  QualityFailure,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface QualityFailureTableProps {
  failures: QualityFailure[];
  onInspectFailure: (failure: QualityFailure) => void;
  onUpdateStatus: (id: string, status: FailureWorkflowStatus) => Promise<void>;
  onAssignOwner: (id: string, owner: string) => Promise<void>;
}

const SEVERITY_VARIANT: Record<QualityFailure['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const WORKFLOW_VARIANT: Record<FailureWorkflowStatus, StatusVariant> = {
  Open: 'critical',
  Investigating: 'warning',
  Resolved: 'healthy',
};

export function QualityFailureTable({
  failures,
  onInspectFailure,
  onUpdateStatus,
  onAssignOwner,
}: QualityFailureTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All States', count: failures.length },
    { value: 'Open', label: 'Open', count: failures.filter((f) => f.status === 'Open').length },
    {
      value: 'Investigating',
      label: 'Investigating',
      count: failures.filter((f) => f.status === 'Investigating').length,
    },
    {
      value: 'Resolved',
      label: 'Resolved',
      count: failures.filter((f) => f.status === 'Resolved').length,
    },
  ];

  const severityOptions: FilterOption[] = [
    { value: 'all', label: 'All Severities', count: failures.length },
    { value: 'Critical', label: 'Critical', count: failures.filter((f) => f.severity === 'Critical').length },
    { value: 'High', label: 'High', count: failures.filter((f) => f.severity === 'High').length },
    { value: 'Medium', label: 'Medium', count: failures.filter((f) => f.severity === 'Medium').length },
    { value: 'Low', label: 'Low', count: failures.filter((f) => f.severity === 'Low').length },
  ];

  const filteredFailures = useMemo(() => {
    const q = search.trim().toLowerCase();
    return failures.filter((f) => {
      if (statusFilter !== 'all' && f.status !== statusFilter) return false;
      if (severityFilter !== 'all' && f.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        f.id.toLowerCase().includes(q) ||
        f.datasetName.toLowerCase().includes(q) ||
        f.ruleName.toLowerCase().includes(q) ||
        f.owner.toLowerCase().includes(q)
      );
    });
  }, [failures, search, statusFilter, severityFilter]);

  const columns: TableColumn<QualityFailure>[] = [
    {
      key: 'id',
      header: 'Failure ID',
      sortable: true,
      sortAccessor: (f) => f.id,
      render: (f) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
          {f.id}
        </span>
      ),
    },
    {
      key: 'datasetName',
      header: 'Dataset',
      sortable: true,
      sortAccessor: (f) => f.datasetName,
      render: (f) => (
        <div>
          <div className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {f.datasetName}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">{f.layer} Layer</div>
        </div>
      ),
    },
    {
      key: 'ruleName',
      header: 'Rule / Issue',
      sortable: true,
      sortAccessor: (f) => f.ruleName,
      render: (f) => (
        <div>
          <div className="text-xs font-medium text-[var(--text-primary)]">{f.ruleName}</div>
          <div className="font-mono text-[11px] text-[var(--text-muted)]">
            {f.affectedColumns.join(', ')}
          </div>
        </div>
      ),
    },
    {
      key: 'failedRecords',
      header: 'Failed Records',
      align: 'right',
      sortable: true,
      sortAccessor: (f) => f.failedRecords,
      render: (f) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--status-error)]">
          {f.failedRecords.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      sortAccessor: (f) => f.severity,
      render: (f) => (
        <StatusBadge status={SEVERITY_VARIANT[f.severity]} label={f.severity} />
      ),
    },
    {
      key: 'owner',
      header: 'Owner',
      render: (f) => (
        <span className="text-xs text-[var(--text-secondary)]">{f.owner}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (f) => f.status,
      render: (f) => (
        <StatusBadge status={WORKFLOW_VARIANT[f.status]} label={f.status} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (f) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button variant="ghost" size="sm" onClick={() => onInspectFailure(f)}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Details</span>
          </Button>
          {f.status === 'Open' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onUpdateStatus(f.id, 'Investigating')}
            >
              <Search className="h-3 w-3" aria-hidden="true" />
              <span>Investigate</span>
            </Button>
          )}
          {f.owner === 'Unassigned' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onAssignOwner(f.id, 'Maya Lin')}
            >
              <UserPlus className="h-3 w-3" aria-hidden="true" />
              <span>Assign</span>
            </Button>
          )}
          {f.status !== 'Resolved' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onUpdateStatus(f.id, 'Resolved')}
            >
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span>Resolve</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="dq-failures-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dq-failures-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Quality Failure Investigation
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Triage active rule violations through Open → Investigating → Resolved workflows and inspect failing payloads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search ID, dataset, rule, owner..."
            className="w-60"
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={setStatusFilter}
          />
          <FilterDropdown
            label="Severity"
            options={severityOptions}
            selectedValue={severityFilter}
            onSelect={setSeverityFilter}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredFailures}
        rowKey={(f) => f.id}
        onRowClick={onInspectFailure}
        emptyTitle="No matching quality failures"
      />
    </section>
  );
}
