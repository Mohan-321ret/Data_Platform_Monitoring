import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Lock,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FilterOption,
  IncidentLifecycleStatus,
  IncidentRecord,
  OpsSeverity,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface IncidentTableProps {
  incidents: IncidentRecord[];
  owners: string[];
  onViewIncident: (incident: IncidentRecord) => void;
  onAssignOwner: (incidentId: string, owner: string) => Promise<void>;
  onInvestigateIncident: (incident: IncidentRecord) => void;
  onChangeStatus: (
    incidentId: string,
    status: IncidentLifecycleStatus
  ) => Promise<void>;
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

export function IncidentTable({
  incidents,
  owners,
  onViewIncident,
  onAssignOwner,
  onInvestigateIncident,
  onChangeStatus,
}: IncidentTableProps) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [ownerFilter, setOwnerFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const severityOptions: FilterOption[] = [
    { value: 'all', label: 'All Severities', count: incidents.length },
    { value: 'Critical', label: 'Critical', count: incidents.filter((i) => i.severity === 'Critical').length },
    { value: 'High', label: 'High', count: incidents.filter((i) => i.severity === 'High').length },
    { value: 'Medium', label: 'Medium', count: incidents.filter((i) => i.severity === 'Medium').length },
    { value: 'Low', label: 'Low', count: incidents.filter((i) => i.severity === 'Low').length },
  ];

  const statusOptions: FilterOption[] = useMemo(() => {
    const statuses: IncidentLifecycleStatus[] = [
      'New',
      'Acknowledged',
      'Investigating',
      'Mitigating',
      'Resolved',
      'Closed',
    ];
    return [
      { value: 'all', label: 'All Statuses', count: incidents.length },
      ...statuses.map((s) => ({
        value: s,
        label: s,
        count: incidents.filter((i) => i.status === s).length,
      })),
    ];
  }, [incidents]);

  const categoryOptions: FilterOption[] = useMemo(() => {
    const cats = Array.from(new Set(incidents.map((i) => i.category)));
    return [
      { value: 'all', label: 'All Categories', count: incidents.length },
      ...cats.map((c) => ({
        value: c,
        label: c,
        count: incidents.filter((i) => i.category === c).length,
      })),
    ];
  }, [incidents]);

  const ownerOptions: FilterOption[] = [
    { value: 'all', label: 'All Owners', count: incidents.length },
    ...owners.map((o) => ({
      value: o,
      label: o,
      count: incidents.filter((i) => i.assignedTo === o).length,
    })),
  ];

  const dateOptions: FilterOption[] = [
    { value: 'all', label: 'All Dates' },
    { value: 'today', label: 'Today (Dec 16)' },
    { value: '7d', label: 'Last 7 Days' },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (severityFilter !== 'all' && inc.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && inc.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && inc.category !== categoryFilter) return false;
      if (ownerFilter !== 'all' && inc.assignedTo !== ownerFilter) return false;
      if (dateFilter === 'today' && !inc.createdAt.includes('2026-12-16')) {
        return false;
      }
      if (!q) return true;
      return (
        inc.id.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.relatedPipeline.toLowerCase().includes(q) ||
        inc.relatedDataset.toLowerCase().includes(q) ||
        inc.relatedResource.toLowerCase().includes(q)
      );
    });
  }, [
    incidents,
    search,
    severityFilter,
    statusFilter,
    categoryFilter,
    ownerFilter,
    dateFilter,
  ]);

  const columns: TableColumn<IncidentRecord>[] = [
    {
      key: 'id',
      header: 'Incident ID',
      sortable: true,
      sortAccessor: (row) => row.id,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
          {row.id}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Title',
      sortable: true,
      sortAccessor: (row) => row.title,
      render: (row) => (
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">
            {row.title}
          </div>
          {row.rootCauseSummary && (
            <div className="text-[11px] text-[var(--text-muted)]">
              Root Cause: {row.rootCauseSummary}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      sortAccessor: (row) => row.category,
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">{row.category}</span>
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
      key: 'relatedResource',
      header: 'Related Resource',
      render: (row) => (
        <div className="font-mono text-[11px]">
          <div className="text-[var(--text-primary)]">{row.relatedPipeline}</div>
          <div className="text-[var(--text-muted)]">{row.relatedResource}</div>
        </div>
      ),
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      sortable: true,
      sortAccessor: (row) => row.assignedTo,
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">{row.assignedTo}</span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created At',
      sortable: true,
      sortAccessor: (row) => row.createdAt,
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {row.createdAt}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={LIFECYCLE_VARIANT[row.status]} label={row.status} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onViewIncident(row);
            }}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View</span>
          </Button>
          {row.assignedTo === 'Unassigned' && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                void onAssignOwner(row.id, owners[0]);
              }}
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Assign</span>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onInvestigateIncident(row);
            }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Investigate</span>
          </Button>
          {row.status !== 'Resolved' && row.status !== 'Closed' && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                void onChangeStatus(row.id, 'Resolved');
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resolve</span>
            </Button>
          )}
          {row.status === 'Resolved' && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                void onChangeStatus(row.id, 'Closed');
              }}
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Close</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="inc-list-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="inc-list-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Active &amp; Historical Incidents
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Search, filter, assign, investigate, resolve, or close data reliability incidents. Click any row to open the full Incident Workspace.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          Showing {filtered.length} of {incidents.length}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search incident ID, title, pipeline, or dataset..."
          className="w-64"
        />
        <FilterDropdown
          label="Severity"
          options={severityOptions}
          selectedValue={severityFilter}
          onSelect={setSeverityFilter}
        />
        <FilterDropdown
          label="Status"
          options={statusOptions}
          selectedValue={statusFilter}
          onSelect={setStatusFilter}
        />
        <FilterDropdown
          label="Category"
          options={categoryOptions}
          selectedValue={categoryFilter}
          onSelect={setCategoryFilter}
        />
        <FilterDropdown
          label="Owner"
          options={ownerOptions}
          selectedValue={ownerFilter}
          onSelect={setOwnerFilter}
        />
        <FilterDropdown
          label="Date"
          options={dateOptions}
          selectedValue={dateFilter}
          onSelect={setDateFilter}
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.id}
        onRowClick={onViewIncident}
        emptyTitle="No incidents match current filters"
        emptyDescription="Clear filters to inspect the incident queue."
      />
    </section>
  );
}
