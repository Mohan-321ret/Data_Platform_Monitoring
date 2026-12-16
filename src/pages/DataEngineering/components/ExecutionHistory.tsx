import { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import type {
  FilterOption,
  PipelineExecutionRecordDE,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface ExecutionHistoryProps {
  executions: PipelineExecutionRecordDE[];
}

const EXEC_STATUS_VARIANT: Record<PipelineExecutionRecordDE['status'], StatusVariant> = {
  Success: 'healthy',
  Failed: 'critical',
  Running: 'info',
};

export function ExecutionHistory({ executions }: ExecutionHistoryProps) {
  const [pipelineSearch, setPipelineSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedExecution, setSelectedExecution] =
    useState<PipelineExecutionRecordDE | null>(null);

  const statusOptions = useMemo<FilterOption[]>(
    () => [
      { value: 'all', label: 'All Statuses', count: executions.length },
      {
        value: 'Success',
        label: 'Success',
        count: executions.filter((e) => e.status === 'Success').length,
      },
      {
        value: 'Failed',
        label: 'Failed',
        count: executions.filter((e) => e.status === 'Failed').length,
      },
      {
        value: 'Running',
        label: 'Running',
        count: executions.filter((e) => e.status === 'Running').length,
      },
    ],
    [executions]
  );

  const dateOptions: FilterOption[] = [
    { value: 'all', label: 'All Dates' },
    { value: 'today', label: 'Today' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
  ];

  const filteredExecutions = useMemo(() => {
    const q = pipelineSearch.trim().toLowerCase();
    return executions.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesDate =
        dateFilter === 'all' ||
        (dateFilter === 'today' && item.dateBucket === 'today') ||
        (dateFilter === '7d' &&
          (item.dateBucket === 'today' || item.dateBucket === '7d')) ||
        dateFilter === '30d';
      const matchesQuery =
        !q ||
        item.pipelineName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      return matchesStatus && matchesDate && matchesQuery;
    });
  }, [executions, pipelineSearch, statusFilter, dateFilter]);

  const columns: TableColumn<PipelineExecutionRecordDE>[] = [
    {
      key: 'id',
      header: 'Execution ID',
      sortable: true,
      sortAccessor: (row) => row.id,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
          {row.id}
        </span>
      ),
    },
    {
      key: 'pipelineName',
      header: 'Pipeline Name',
      sortable: true,
      sortAccessor: (row) => row.pipelineName,
      render: (row) => (
        <span className="text-xs font-medium text-[var(--text-primary)]">
          {row.pipelineName}
        </span>
      ),
    },
    {
      key: 'startTime',
      header: 'Start Time',
      sortable: true,
      sortAccessor: (row) => row.startTime,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
          {row.startTime}
        </span>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)] whitespace-nowrap">
          {row.duration}
        </span>
      ),
    },
    {
      key: 'recordsProcessed',
      header: 'Records Processed',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.recordsProcessed,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
          {row.recordsProcessed.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={EXEC_STATUS_VARIANT[row.status]} label={row.status} />
      ),
    },
    {
      key: 'triggerType',
      header: 'Trigger Type',
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap">
          {row.triggerType}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedExecution(row);
          }}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Details</span>
        </Button>
      ),
    },
  ];

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Pipeline Execution History</CardTitle>
              <CardDescription>
                Historical and simulated pipeline runs; click any execution to inspect stages and logs
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={pipelineSearch}
                onChange={setPipelineSearch}
                placeholder="Filter by pipeline or ID..."
                ariaLabel="Filter execution history by pipeline name"
                className="w-full sm:w-56"
              />
              <FilterDropdown
                label="Status"
                options={statusOptions}
                selectedValue={statusFilter}
                onSelect={setStatusFilter}
              />
              <FilterDropdown
                label="Date"
                options={dateOptions}
                selectedValue={dateFilter}
                onSelect={setDateFilter}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={filteredExecutions}
            rowKey={(row) => row.id}
            onRowClick={(row) => setSelectedExecution(row)}
            emptyTitle="No matching executions"
            emptyDescription="Adjust your pipeline search, status, or date filters."
          />
        </CardContent>
      </Card>

      {/* Detailed Execution View Modal */}
      <Dialog
        open={Boolean(selectedExecution)}
        onOpenChange={(open) => {
          if (!open) setSelectedExecution(null);
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-2.5 pr-6">
              <DialogTitle className="font-mono">
                {selectedExecution?.id} · {selectedExecution?.pipelineName}
              </DialogTitle>
              {selectedExecution && (
                <StatusBadge
                  status={EXEC_STATUS_VARIANT[selectedExecution.status]}
                  label={selectedExecution.status}
                />
              )}
            </div>
            <DialogDescription>
              Started {selectedExecution?.startTime} · Trigger: {selectedExecution?.triggerType} · Duration:{' '}
              {selectedExecution?.duration}
            </DialogDescription>
          </DialogHeader>

          {selectedExecution && (
            <div className="space-y-5 py-1">
              <dl className="grid grid-cols-2 gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-4 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-[var(--text-muted)]">Records Read</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {selectedExecution.recordsRead.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Records Written</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {selectedExecution.recordsWritten.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Records Rejected</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {selectedExecution.recordsRejected.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Error Count</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {selectedExecution.errorCount}
                  </dd>
                </div>
              </dl>

              {selectedExecution.errorDetails && (
                <div className="rounded-md border border-[var(--status-error)]/40 bg-[var(--status-error-soft)] px-3.5 py-2.5 text-xs text-[var(--status-error)]">
                  <strong>Error Details:</strong> {selectedExecution.errorDetails}
                </div>
              )}

              {/* Task-level Stage Progress */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                  Task-Level Progress
                </h4>
                <div className="divide-y divide-[var(--border-subtle)] rounded-md border border-[var(--border-subtle)]">
                  {selectedExecution.stages.map((st) => (
                    <div
                      key={st.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[var(--text-primary)]">
                        {st.name}
                      </span>
                      <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                        <span>{st.duration}</span>
                        <span>{st.recordsProcessed.toLocaleString()} rows</span>
                        <StatusBadge
                          status={
                            st.status === 'Completed'
                              ? 'healthy'
                              : st.status === 'Failed'
                              ? 'critical'
                              : st.status === 'Running'
                              ? 'info'
                              : 'neutral'
                          }
                          label={st.status}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Execution Logs */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                  Execution Logs
                </h4>
                <div className="max-h-48 overflow-y-auto rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-[11px] space-y-1">
                  {selectedExecution.logs.map((log, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-[var(--text-muted)]">[{log.timestamp}]</span>
                      <span
                        className={
                          log.level === 'ERROR'
                            ? 'text-[var(--status-error)] font-semibold'
                            : log.level === 'WARN'
                            ? 'text-[var(--status-warning)] font-semibold'
                            : 'text-[var(--accent-primary)] font-semibold'
                        }
                      >
                        {log.level}
                      </span>
                      <span className="text-[var(--text-secondary)]">[{log.stage}]</span>
                      <span className="text-[var(--text-primary)]">{log.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedExecution(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
