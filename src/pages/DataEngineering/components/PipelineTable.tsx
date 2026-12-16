import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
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
import type {
  DataPipeline,
  FilterOption,
  MedallionLayer,
  PipelineStatus,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface PipelineTableProps {
  pipelines: DataPipeline[];
  onCreatePipeline: () => void;
  onViewPipeline: (pipeline: DataPipeline) => void;
  onEditPipeline: (pipeline: DataPipeline) => void;
  onDuplicatePipeline: (pipeline: DataPipeline) => void;
  onDeletePipeline: (pipeline: DataPipeline) => void;
  onRunPipeline: (pipeline: DataPipeline) => void;
}

const STATUS_VARIANT: Record<PipelineStatus, StatusVariant> = {
  Active: 'healthy',
  Running: 'info',
  Failed: 'critical',
  Paused: 'neutral',
};

const PAGE_SIZE = 5;

export function PipelineTable({
  pipelines,
  onCreatePipeline,
  onViewPipeline,
  onEditPipeline,
  onDuplicatePipeline,
  onDeletePipeline,
  onRunPipeline,
}: PipelineTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [layerFilter, setLayerFilter] = useState('all');
  const [page, setPage] = useState(1);

  const statusOptions = useMemo<FilterOption[]>(() => {
    const statuses: PipelineStatus[] = ['Active', 'Running', 'Failed', 'Paused'];
    return [
      { value: 'all', label: 'All Statuses', count: pipelines.length },
      ...statuses.map((st) => ({
        value: st,
        label: st,
        count: pipelines.filter((p) => p.status === st).length,
      })),
    ];
  }, [pipelines]);

  const layerOptions = useMemo<FilterOption[]>(() => {
    const layers: MedallionLayer[] = ['Bronze', 'Silver', 'Gold'];
    return [
      { value: 'all', label: 'All Layers', count: pipelines.length },
      ...layers.map((l) => ({
        value: l,
        label: l,
        count: pipelines.filter((p) => p.targetLayer === l).length,
      })),
    ];
  }, [pipelines]);

  const filteredPipelines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pipelines.filter((p) => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesLayer = layerFilter === 'all' || p.targetLayer === layerFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.sourceSystem.toLowerCase().includes(q) ||
        p.targetDataset.toLowerCase().includes(q);
      return matchesStatus && matchesLayer && matchesSearch;
    });
  }, [pipelines, searchQuery, statusFilter, layerFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPipelines.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedPipelines = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPipelines.slice(start, start + PAGE_SIZE);
  }, [filteredPipelines, safePage]);

  const columns: TableColumn<DataPipeline>[] = [
    {
      key: 'name',
      header: 'Pipeline Name',
      sortable: true,
      sortAccessor: (row) => row.name,
      render: (row) => (
        <div className="min-w-[200px] max-w-[280px]">
          <div className="font-semibold text-xs text-[var(--text-primary)]">
            {row.name}
          </div>
          <div className="truncate text-[11px] text-[var(--text-muted)]">
            {row.description}
          </div>
        </div>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      sortable: true,
      sortAccessor: (row) => row.sourceSystem,
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">{row.sourceSystem}</span>
      ),
    },
    {
      key: 'targetLayer',
      header: 'Target Layer',
      sortable: true,
      sortAccessor: (row) => row.targetLayer,
      render: (row) => (
        <div>
          <div className="font-mono text-xs font-medium text-[var(--text-primary)]">
            {row.targetLayer}
          </div>
          <div className="font-mono text-[11px] text-[var(--text-muted)]">
            {row.targetDataset}
          </div>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule',
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap">
          {row.schedule}
        </span>
      ),
    },
    {
      key: 'lastExecution',
      header: 'Last Run',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
          {row.lastExecution}
        </span>
      ),
    },
    {
      key: 'successRate',
      header: 'Success Rate',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.successRate,
      render: (row) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
          {row.successRate.toFixed(1)}%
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
      render: (row) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRunPipeline(row)}
            title={`Run simulated pipeline ${row.name}`}
          >
            <Play className="h-3 w-3 text-[var(--status-success)]" aria-hidden="true" />
            <span>Run</span>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="View Pipeline"
            aria-label={`View ${row.name}`}
            onClick={() => onViewPipeline(row)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Edit Configuration"
            aria-label={`Edit ${row.name}`}
            onClick={() => onEditPipeline(row)}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Duplicate Pipeline"
            aria-label={`Duplicate ${row.name}`}
            onClick={() => onDuplicatePipeline(row)}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Delete Pipeline"
            aria-label={`Delete ${row.name}`}
            onClick={() => onDeletePipeline(row)}
            className="hover:text-[var(--status-error)]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Pipeline Management</CardTitle>
            <CardDescription>
              Configure, clone, schedule, and simulate Medallion ETL orchestration pipelines
            </CardDescription>
          </div>
          <Button onClick={onCreatePipeline}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Pipeline</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <SearchInput
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setPage(1);
            }}
            placeholder="Search pipeline, source, dataset..."
            ariaLabel="Search pipelines"
            className="w-full sm:w-64"
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
          />
          <FilterDropdown
            label="Layer"
            options={layerOptions}
            selectedValue={layerFilter}
            onSelect={(val) => {
              setLayerFilter(val);
              setPage(1);
            }}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <DataTable
          columns={columns}
          data={paginatedPipelines}
          rowKey={(row) => row.id}
          onRowClick={onViewPipeline}
          emptyTitle="No matching pipelines"
          emptyDescription="Adjust your search or filters, or create a new pipeline."
        />

        <div className="flex flex-col gap-2 pt-1 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono tabular-nums">
            Showing{' '}
            {filteredPipelines.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredPipelines.length)} of{' '}
            {filteredPipelines.length} pipelines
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
  );
}
