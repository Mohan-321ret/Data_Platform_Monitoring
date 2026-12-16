import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Eye, Workflow } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartTooltip,
  DataTable,
  FilterDropdown,
  ReusableModal,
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
import type {
  FilterOption,
  PipelineExecutionRecord,
  PipelineExecutionStatus,
  PipelineStatusSlice,
  PipelineTrendPoint,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface PipelineHealthSectionProps {
  distribution: PipelineStatusSlice[];
  trend: PipelineTrendPoint[];
  executions: PipelineExecutionRecord[];
}

const STATUS_TO_VARIANT: Record<PipelineExecutionStatus, StatusVariant> = {
  Successful: 'healthy',
  Running: 'info',
  Failed: 'critical',
  Queued: 'warning',
};

const PAGE_SIZE = 5;

export function PipelineHealthSection({
  distribution,
  trend,
  executions,
}: PipelineHealthSectionProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [selectedExecution, setSelectedExecution] =
    useState<PipelineExecutionRecord | null>(null);

  const totalPipelinesCount = useMemo(
    () => distribution.reduce((acc, slice) => acc + slice.count, 0),
    [distribution]
  );

  const statusOptions = useMemo<FilterOption[]>(() => {
    const counts: Record<string, number> = {
      Successful: 0,
      Running: 0,
      Failed: 0,
      Queued: 0,
    };
    executions.forEach((item) => {
      counts[item.status] = (counts[item.status] ?? 0) + 1;
    });
    return [
      { value: 'all', label: 'All Statuses', count: executions.length },
      { value: 'Running', label: 'Running', count: counts.Running },
      { value: 'Successful', label: 'Successful', count: counts.Successful },
      { value: 'Failed', label: 'Failed', count: counts.Failed },
      { value: 'Queued', label: 'Queued', count: counts.Queued },
    ];
  }, [executions]);

  const filteredExecutions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return executions.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.pipelineName.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.owner.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [executions, searchQuery, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredExecutions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedExecutions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredExecutions.slice(start, start + PAGE_SIZE);
  }, [filteredExecutions, safePage]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const columns: TableColumn<PipelineExecutionRecord>[] = [
    {
      key: 'pipelineName',
      header: 'Pipeline Name',
      sortable: true,
      sortAccessor: (row) => row.pipelineName,
      render: (row) => (
        <div className="min-w-[180px]">
          <div className="font-medium text-[var(--text-primary)]">{row.pipelineName}</div>
          <div className="font-mono text-[11px] text-[var(--text-muted)]">{row.id}</div>
        </div>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      sortable: true,
      sortAccessor: (row) => row.source,
      render: (row) => (
        <span className="text-[var(--text-secondary)] whitespace-nowrap">{row.source}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={STATUS_TO_VARIANT[row.status]} label={row.status} />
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
      sortable: true,
      sortAccessor: (row) => row.durationSeconds,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)] whitespace-nowrap">
          {row.durationFormatted}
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
          {row.recordsProcessed > 0 ? row.recordsProcessed.toLocaleString() : '—'}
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
          <span>View details</span>
        </Button>
      ),
    },
  ];

  return (
    <section aria-labelledby="pipeline-health-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Workflow className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2
            id="pipeline-health-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Pipeline Health Overview
          </h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/pipeline-observability')}
        >
          <span>Open Pipeline Observability</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>

      {/* Charts Row: Status Distribution Donut + Execution Trend */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Donut Distribution Card */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle>Pipeline Status Distribution</CardTitle>
            <CardDescription>
              Live state breakdown across {totalPipelinesCount} registered pipelines
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
              <div className="relative h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribution}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {distribution.map((slice) => (
                        <Cell key={slice.name} fill={slice.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip valueSuffix=" pipelines" />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-xl font-bold tabular-nums text-[var(--text-primary)]">
                    {totalPipelinesCount}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">Total</span>
                </div>
              </div>

              <div className="space-y-2.5">
                {distribution.map((slice) => {
                  const pct = Math.round((slice.count / totalPipelinesCount) * 100);
                  return (
                    <div
                      key={slice.name}
                      className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2 last:border-0 last:pb-0 text-xs"
                    >
                      <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-sm"
                          style={{ backgroundColor: slice.color }}
                          aria-hidden="true"
                        />
                        <span>{slice.name}</span>
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                        {slice.count}{' '}
                        <span className="font-normal text-[var(--text-muted)]">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Execution Trend Chart */}
        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Pipeline Execution Trend</CardTitle>
                <CardDescription>
                  Successful, failed, and total execution volume across selected period
                </CardDescription>
              </div>
              <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-[#3b82f6]" aria-hidden="true" />
                  <span>Total</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-[#22c55e]" aria-hidden="true" />
                  <span>Successful</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-[#ef4444]" aria-hidden="true" />
                  <span>Failed</span>
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trend}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--border-subtle)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip valueSuffix=" runs" />} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Total"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="successful"
                    name="Successful"
                    stroke="#22c55e"
                    fill="#22c55e"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="failed"
                    name="Failed"
                    stroke="#ef4444"
                    fill="#ef4444"
                    fillOpacity={0.16}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Pipeline Executions Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Recent Pipeline Executions</CardTitle>
              <CardDescription>
                Inspect latest batch and streaming pipeline runs with sortable execution telemetry
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search pipeline or source..."
                ariaLabel="Search pipeline executions"
                className="w-full sm:w-56"
              />
              <FilterDropdown
                label="Status"
                options={statusOptions}
                selectedValue={statusFilter}
                onSelect={handleStatusChange}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <DataTable
            columns={columns}
            data={paginatedExecutions}
            rowKey={(row) => row.id}
            onRowClick={(row) => setSelectedExecution(row)}
            emptyTitle="No matching pipeline runs"
            emptyDescription="Adjust your search term or status filter to inspect recent executions."
          />

          {/* Pagination Bar */}
          <div className="flex flex-col gap-2 pt-1 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono tabular-nums">
              Showing{' '}
              {filteredExecutions.length === 0
                ? 0
                : (safePage - 1) * PAGE_SIZE + 1}
              –{Math.min(safePage * PAGE_SIZE, filteredExecutions.length)} of{' '}
              {filteredExecutions.length} executions
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </Button>
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                Page {safePage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Execution Details Modal */}
      <ReusableModal
        open={Boolean(selectedExecution)}
        onOpenChange={(open) => {
          if (!open) setSelectedExecution(null);
        }}
        title={selectedExecution?.pipelineName ?? 'Pipeline Execution'}
        description={
          selectedExecution
            ? `Run ID ${selectedExecution.id} · Source: ${selectedExecution.source}`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedExecution(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setSelectedExecution(null);
                navigate('/pipeline-observability');
              }}
            >
              Open in Pipeline Observability
            </Button>
          </>
        }
      >
        {selectedExecution && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <span className="text-xs text-[var(--text-secondary)]">Execution Status</span>
              <StatusBadge
                status={STATUS_TO_VARIANT[selectedExecution.status]}
                label={selectedExecution.status}
              />
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Start Time</dt>
                <dd className="font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">
                  {selectedExecution.startTime}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Duration / SLA</dt>
                <dd className="font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">
                  {selectedExecution.durationFormatted} / {selectedExecution.slaTarget}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Records Processed</dt>
                <dd className="font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">
                  {selectedExecution.recordsProcessed.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Owner</dt>
                <dd className="text-xs font-medium text-[var(--text-primary)]">
                  {selectedExecution.owner}
                </dd>
              </div>
            </dl>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              {selectedExecution.notes}
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
