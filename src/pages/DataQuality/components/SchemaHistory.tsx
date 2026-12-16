import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Eye, ShieldAlert } from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  ReusableModal,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FilterOption,
  SchemaDriftEvent,
  SchemaDriftStatus,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface SchemaHistoryProps {
  events: SchemaDriftEvent[];
  onUpdateStatus: (id: string, status: SchemaDriftStatus) => Promise<void>;
}

const SEVERITY_VARIANT: Record<SchemaDriftEvent['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const DRIFT_STATUS_VARIANT: Record<SchemaDriftStatus, StatusVariant> = {
  'Pending Review': 'warning',
  Acknowledged: 'info',
  'Marked Expected': 'healthy',
  'Incident Created': 'critical',
};

export function SchemaHistory({
  events,
  onUpdateStatus,
}: SchemaHistoryProps) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<SchemaDriftEvent | null>(null);

  const severityOptions: FilterOption[] = [
    { value: 'all', label: 'All Severities', count: events.length },
    { value: 'Critical', label: 'Critical', count: events.filter((e) => e.severity === 'Critical').length },
    { value: 'High', label: 'High', count: events.filter((e) => e.severity === 'High').length },
    { value: 'Medium', label: 'Medium', count: events.filter((e) => e.severity === 'Medium').length },
    { value: 'Low', label: 'Low', count: events.filter((e) => e.severity === 'Low').length },
  ];

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All Statuses', count: events.length },
    {
      value: 'Pending Review',
      label: 'Pending Review',
      count: events.filter((e) => e.status === 'Pending Review').length,
    },
    {
      value: 'Acknowledged',
      label: 'Acknowledged',
      count: events.filter((e) => e.status === 'Acknowledged').length,
    },
    {
      value: 'Marked Expected',
      label: 'Marked Expected',
      count: events.filter((e) => e.status === 'Marked Expected').length,
    },
    {
      value: 'Incident Created',
      label: 'Incident Created',
      count: events.filter((e) => e.status === 'Incident Created').length,
    },
  ];

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (severityFilter !== 'all' && e.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.id.toLowerCase().includes(q) ||
        e.datasetName.toLowerCase().includes(q) ||
        e.columnName.toLowerCase().includes(q) ||
        e.changeType.toLowerCase().includes(q)
      );
    });
  }, [events, search, severityFilter, statusFilter]);

  const columns: TableColumn<SchemaDriftEvent>[] = [
    {
      key: 'id',
      header: 'Event ID',
      sortable: true,
      sortAccessor: (e) => e.id,
      render: (e) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
            {e.id}
          </span>
          {e.simulated && (
            <span className="rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
              SIM
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'datasetName',
      header: 'Dataset & Column',
      sortable: true,
      sortAccessor: (e) => e.datasetName,
      render: (e) => (
        <div className="font-mono text-xs">
          <div className="font-semibold text-[var(--text-primary)]">{e.datasetName}</div>
          <div className="text-[11px] text-[var(--text-muted)]">{e.columnName}</div>
        </div>
      ),
    },
    {
      key: 'changeType',
      header: 'Change Type',
      sortable: true,
      sortAccessor: (e) => e.changeType,
      render: (e) => (
        <span className="text-xs font-medium text-[var(--text-primary)]">{e.changeType}</span>
      ),
    },
    {
      key: 'diff',
      header: 'Previous → New',
      render: (e) => (
        <div className="font-mono text-[11px]">
          <div className="text-[var(--text-muted)]">From: {e.previousValue}</div>
          <div className="text-[var(--text-primary)]">To: {e.newValue}</div>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      sortAccessor: (e) => e.severity,
      render: (e) => (
        <StatusBadge status={SEVERITY_VARIANT[e.severity]} label={e.severity} />
      ),
    },
    {
      key: 'detectedAt',
      header: 'Detected At',
      render: (e) => (
        <span className="font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
          {e.detectedAt}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (e) => (
        <StatusBadge status={DRIFT_STATUS_VARIANT[e.status]} label={e.status} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (e) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(ev) => ev.stopPropagation()}
        >
          <Button variant="ghost" size="sm" onClick={() => setSelectedEvent(e)}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Details</span>
          </Button>
          {e.status === 'Pending Review' && (
            <>
              <Button
                variant="outline"
                size="sm"
                title="Acknowledge drift event"
                onClick={() => void onUpdateStatus(e.id, 'Acknowledged')}
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>Ack</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                title="Mark drift as expected"
                onClick={() => void onUpdateStatus(e.id, 'Marked Expected')}
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                <span>Expected</span>
              </Button>
            </>
          )}
          {e.status !== 'Incident Created' && e.status !== 'Marked Expected' && (
            <Button
              variant="outline"
              size="sm"
              title="Create simulated incident"
              onClick={() => void onUpdateStatus(e.id, 'Incident Created')}
            >
              <ShieldAlert className="h-3 w-3 text-[var(--status-error)]" aria-hidden="true" />
              <span>Incident</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="dq-schema-history-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dq-schema-history-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Schema Drift Event History
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Audit trail of detected schema mutations, severity classifications, and review resolutions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search event, dataset, column..."
            className="w-60"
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
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredEvents}
        rowKey={(e) => e.id}
        onRowClick={setSelectedEvent}
        emptyTitle="No matching schema drift events"
      />

      <ReusableModal
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
        title={selectedEvent ? `${selectedEvent.id}: ${selectedEvent.changeType}` : 'Drift Details'}
        description={
          selectedEvent
            ? `${selectedEvent.datasetName}.${selectedEvent.columnName} • Detected ${selectedEvent.detectedAt}`
            : undefined
        }
        maxWidthClass="max-w-lg"
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {selectedEvent && selectedEvent.status !== 'Marked Expected' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void onUpdateStatus(selectedEvent.id, 'Marked Expected');
                    setSelectedEvent(null);
                  }}
                >
                  Mark as Expected
                </Button>
              )}
              {selectedEvent && selectedEvent.status !== 'Incident Created' && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    void onUpdateStatus(selectedEvent.id, 'Incident Created');
                    setSelectedEvent(null);
                  }}
                >
                  Create Simulated Incident
                </Button>
              )}
            </div>
            <Button size="sm" onClick={() => setSelectedEvent(null)}>
              Close
            </Button>
          </div>
        }
      >
        {selectedEvent && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                status={SEVERITY_VARIANT[selectedEvent.severity]}
                label={selectedEvent.severity}
              />
              <StatusBadge
                status={DRIFT_STATUS_VARIANT[selectedEvent.status]}
                label={selectedEvent.status}
              />
              {selectedEvent.linkedIncidentId && (
                <span className="font-mono text-[var(--status-error)]">
                  Linked Incident: {selectedEvent.linkedIncidentId}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--border-subtle)] p-3 font-mono">
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">Previous Contract</div>
                <div className="mt-1 text-[var(--text-secondary)]">
                  {selectedEvent.previousValue}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">New Contract</div>
                <div className="mt-1 text-[var(--text-primary)]">{selectedEvent.newValue}</div>
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] p-3">
              <div className="font-semibold text-[var(--text-secondary)]">Impact Assessment</div>
              <p className="mt-1 text-[var(--text-primary)]">{selectedEvent.impactSummary}</p>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
