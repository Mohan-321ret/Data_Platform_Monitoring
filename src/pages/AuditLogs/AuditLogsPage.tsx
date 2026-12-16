import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSearch,
  History,
  Info,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import {
  DataTable,
  LoadingState,
  PageHeader,
  SearchInput,
  StatCard,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import { auditService } from '@/src/services/auditService';
import type {
  AuditEventRecord,
  AuditOverviewKPIs,
  StatusVariant,
  TableColumn,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

const PAGE_SIZE = 8;

const STATUS_VARIANT: Record<AuditEventRecord['status'], StatusVariant> = {
  Success: 'healthy',
  Warning: 'warning',
  Failed: 'critical',
};

const ACTION_VARIANT: Record<AuditEventRecord['actionType'], StatusVariant> = {
  Create: 'info',
  Update: 'neutral',
  Execute: 'info',
  Approve: 'healthy',
  Reject: 'warning',
  Detect: 'warning',
  Resolve: 'healthy',
  Security: 'critical',
  Config: 'neutral',
};

export function AuditLogsPage() {
  useDocumentTitle('Audit Logs & Governance Trail');

  const [kpis, setKpis] = useState<AuditOverviewKPIs | null>(null);
  const [events, setEvents] = useState<AuditEventRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [userFilter, setUserFilter] = useState('all');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRangeFilter, setDateRangeFilter] = useState<'all' | 'today' | '7d'>('all');
  const [page, setPage] = useState(1);

  const [selectedEvent, setSelectedEvent] = useState<AuditEventRecord | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await auditService.getAuditLogs();
      setKpis(data.kpis);
      setEvents(data.events);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
    const unsub = auditService.subscribe(() => {
      setEvents(auditService.getEventsSync());
      setKpis(auditService.getKPIsSync());
    });
    return unsub;
  }, [loadData]);

  const userOptions = useMemo(
    () => Array.from(new Set(events.map((e) => e.user))).sort(),
    [events]
  );

  const moduleOptions = useMemo(
    () => Array.from(new Set(events.map((e) => e.module))).sort(),
    [events]
  );

  const typeOptions = useMemo(
    () => Array.from(new Set(events.map((e) => e.actionType))).sort(),
    [events]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const todayDate = new Date().toISOString().slice(0, 10);

    return events.filter((event) => {
      if (userFilter !== 'all' && event.user !== userFilter) return false;
      if (moduleFilter !== 'all' && event.module !== moduleFilter) return false;
      if (typeFilter !== 'all' && event.actionType !== typeFilter) return false;
      if (statusFilter !== 'all' && event.status !== statusFilter) return false;

      if (dateRangeFilter === 'today') {
        const prefix = event.timestamp.slice(0, 10);
        if (prefix !== todayDate && prefix !== '2026-12-16') return false;
      }

      if (q) {
        const haystack =
          `${event.id} ${event.user} ${event.action} ${event.module} ${event.resource} ${event.description} ${event.ipAddress}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [events, userFilter, moduleFilter, typeFilter, statusFilter, dateRangeFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedEvents = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredEvents.slice(start, start + PAGE_SIZE);
  }, [filteredEvents, safePage]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, userFilter, moduleFilter, typeFilter, statusFilter, dateRangeFilter]);

  const columns: TableColumn<AuditEventRecord>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      sortAccessor: (row) => row.timestamp,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
          {row.timestamp}
        </span>
      ),
    },
    {
      key: 'user',
      header: 'User / Actor',
      sortable: true,
      sortAccessor: (row) => row.user,
      render: (row) => (
        <span className="text-xs font-medium text-[var(--text-primary)] whitespace-nowrap">
          {row.user}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      sortable: true,
      sortAccessor: (row) => row.action,
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-[var(--text-primary)]">{row.action}</p>
          <p className="mt-0.5 line-clamp-1 max-w-[260px] text-[11px] text-[var(--text-muted)]">
            {row.description}
          </p>
        </div>
      ),
    },
    {
      key: 'actionType',
      header: 'Type',
      sortable: true,
      sortAccessor: (row) => row.actionType,
      render: (row) => (
        <StatusBadge status={ACTION_VARIANT[row.actionType]} label={row.actionType} />
      ),
    },
    {
      key: 'module',
      header: 'Module',
      sortable: true,
      sortAccessor: (row) => row.module,
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap">
          {row.module}
        </span>
      ),
    },
    {
      key: 'resource',
      header: 'Target Resource',
      sortable: true,
      sortAccessor: (row) => row.resource,
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-primary)] whitespace-nowrap">
          {row.resource}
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
      key: 'ipAddress',
      header: 'IP Address',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {row.ipAddress}
        </span>
      ),
    },
  ];

  const handleResetFilters = () => {
    setSearchQuery('');
    setUserFilter('all');
    setModuleFilter('all');
    setTypeFilter('all');
    setStatusFilter('all');
    setDateRangeFilter('all');
  };

  if (loading || !kpis) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Audit Logs"
          description="Immutable operational & security activity log across platform configuration, pipelines, approvals, and simulated recoveries."
          icon={History}
        />
        <LoadingState variant="page" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Audit Logs"
        description="Trace user actions, automated detections, human approvals, and configuration changes across every platform module."
        icon={History}
        actions={
          <Button
            variant="default"
            size="sm"
            onClick={() => auditService.exportAuditCsv(filteredEvents)}
            disabled={filteredEvents.length === 0}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV ({filteredEvents.length})</span>
          </Button>
        }
      />

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Live Workspace Audit Trail: Actions performed across Data Sources, Pipelines, Quality Rules, Recovery Approvals, Settings, and the Demo Scenario append here in real time.
        </span>
      </div>

      {/* Audit Overview KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total Activities"
          value={kpis.totalActivities}
          subtitle="Recorded events"
          icon={Activity}
        />
        <StatCard
          label="Successful Activities"
          value={kpis.successfulActivities}
          subtitle="Completed cleanly"
          icon={CheckCircle2}
        />
        <StatCard
          label="Failed Activities"
          value={kpis.failedActivities}
          subtitle="Blocked or errored"
          icon={AlertOctagon}
        />
        <StatCard
          label="Security Events"
          value={kpis.securityEvents}
          subtitle="RBAC & policy checks"
          icon={ShieldAlert}
        />
        <StatCard
          label="Users Active Today"
          value={kpis.usersActiveToday}
          subtitle="Distinct operators"
          icon={Users}
        />
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search event ID, actor, action, resource..."
              ariaLabel="Search audit events"
            />
          </div>

          <select
            aria-label="Filter by user"
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Users</option>
            {userOptions.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by module"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Modules</option>
            {moduleOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by action type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Action Types</option>
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
            >
              <option value="all">All Statuses</option>
              <option value="Success">Success</option>
              <option value="Warning">Warning</option>
              <option value="Failed">Failed</option>
            </select>
            <select
              aria-label="Filter by date range"
              value={dateRangeFilter}
              onChange={(e) =>
                setDateRangeFilter(e.target.value as 'all' | 'today' | '7d')
              }
              className="h-9 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
            </select>
          </div>
        </div>

        {(searchQuery ||
          userFilter !== 'all' ||
          moduleFilter !== 'all' ||
          typeFilter !== 'all' ||
          statusFilter !== 'all' ||
          dateRangeFilter !== 'all') && (
          <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-xs text-[var(--text-secondary)]">
            <span>
              Showing <strong className="font-mono text-[var(--text-primary)]">{filteredEvents.length}</strong> matching events
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}
      </Card>

      {/* Audit Table */}
      <DataTable
        columns={columns}
        data={pagedEvents}
        rowKey={(row) => row.id}
        onRowClick={(row) => setSelectedEvent(row)}
        emptyTitle="No matching audit events"
        emptyDescription="Adjust your search query or filters to inspect platform activity logs."
      />

      {/* Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
        <span className="font-mono tabular-nums">
          Page {safePage} of {totalPages} · {filteredEvents.length} total records
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Event Detail Side Drawer */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]"
          onClick={() => setSelectedEvent(null)}
        >
          <aside
            aria-label="Audit Event Details"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
              <div className="flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Audit Event Details
                  </h2>
                  <p className="font-mono text-xs text-[var(--text-muted)]">
                    {selectedEvent.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Close audit detail drawer"
                className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  status={STATUS_VARIANT[selectedEvent.status]}
                  label={selectedEvent.status}
                />
                <StatusBadge
                  status={ACTION_VARIANT[selectedEvent.actionType]}
                  label={selectedEvent.actionType}
                />
                {selectedEvent.isSecurityEvent && (
                  <StatusBadge status="critical" label="Security Audit Event" />
                )}
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-4 space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Action Summary
                </p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {selectedEvent.action}
                </p>
                <p className="leading-relaxed text-[var(--text-secondary)]">
                  {selectedEvent.description}
                </p>
              </div>

              <dl className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {[
                  { label: 'Event ID', value: selectedEvent.id, mono: true },
                  { label: 'Timestamp (UTC)', value: selectedEvent.timestamp, mono: true },
                  { label: 'Actor / User', value: selectedEvent.user },
                  { label: 'Module', value: selectedEvent.module },
                  { label: 'Target Resource', value: selectedEvent.resource, mono: true },
                  { label: 'Source IP Address', value: selectedEvent.ipAddress, mono: true },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 px-4 py-2.5"
                  >
                    <dt className="text-[var(--text-muted)]">{row.label}</dt>
                    <dd
                      className={cn(
                        'text-right font-medium text-[var(--text-primary)]',
                        row.mono && 'font-mono tabular-nums'
                      )}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="border-t border-[var(--border-subtle)] px-5 py-3 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => auditService.exportAuditCsv([selectedEvent])}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export Event CSV</span>
              </Button>
              <Button size="sm" onClick={() => setSelectedEvent(null)}>
                Close
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
