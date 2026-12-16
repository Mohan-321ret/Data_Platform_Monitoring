import { useMemo, useState } from 'react';
import { Columns3, Eye, Info, Table2 } from 'lucide-react';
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
  EngineeringDatasetStatus,
  FilterOption,
  MedallionDataset,
  MedallionLayer,
  StatusVariant,
  TableColumn,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import type { DatasetDetailTab } from './DatasetDetails';

interface DatasetTableProps {
  datasets: MedallionDataset[];
  selectedLayer: MedallionLayer;
  onLayerChange: (layer: MedallionLayer) => void;
  onOpenDetail: (dataset: MedallionDataset, tab: DatasetDetailTab) => void;
}

const STATUS_VARIANT: Record<EngineeringDatasetStatus, StatusVariant> = {
  Active: 'healthy',
  Validating: 'info',
  Warning: 'warning',
  Failed: 'critical',
};

export function DatasetTable({
  datasets,
  selectedLayer,
  onLayerChange,
  onOpenDetail,
}: DatasetTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const layerDatasets = useMemo(
    () => datasets.filter((d) => d.layer === selectedLayer),
    [datasets, selectedLayer]
  );

  const statusOptions = useMemo<FilterOption[]>(() => {
    const statuses: EngineeringDatasetStatus[] = [
      'Active',
      'Validating',
      'Warning',
      'Failed',
    ];
    return [
      { value: 'all', label: 'All Statuses', count: layerDatasets.length },
      ...statuses.map((st) => ({
        value: st,
        label: st,
        count: layerDatasets.filter((d) => d.status === st).length,
      })),
    ];
  }, [layerDatasets]);

  const filteredDatasets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return layerDatasets.filter((d) => {
      const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
      const matchesSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.sourceSystem.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [layerDatasets, searchQuery, statusFilter]);

  const columns: TableColumn<MedallionDataset>[] = [
    {
      key: 'name',
      header: 'Dataset Name',
      sortable: true,
      sortAccessor: (row) => row.name,
      render: (row) => (
        <div className="min-w-[160px]">
          <div className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {row.name}
          </div>
          <div className="truncate text-[11px] text-[var(--text-muted)] max-w-[240px]">
            {row.description}
          </div>
        </div>
      ),
    },
    {
      key: 'layer',
      header: 'Layer',
      render: (row) => (
        <span className="font-mono text-xs font-medium text-[var(--text-secondary)]">
          {row.layer}
        </span>
      ),
    },
    {
      key: 'sourceSystem',
      header: 'Source',
      sortable: true,
      sortAccessor: (row) => row.sourceSystem,
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">{row.sourceSystem}</span>
      ),
    },
    {
      key: 'records',
      header: 'Records',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.records,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
          {row.records.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'storageSize',
      header: 'Storage Size',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
          {row.storageSize}
        </span>
      ),
    },
    {
      key: 'qualityScore',
      header: 'Quality Score',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.qualityScore,
      render: (row) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--status-success)]">
          {row.qualityScore.toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'lastUpdated',
      header: 'Last Updated',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
          {row.lastUpdated}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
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
            variant="ghost"
            size="icon-sm"
            title="View Dataset"
            aria-label={`View dataset ${row.name}`}
            onClick={() => onOpenDetail(row, 'metadata')}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Preview Records"
            aria-label={`Preview records for ${row.name}`}
            onClick={() => onOpenDetail(row, 'preview')}
          >
            <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="View Schema"
            aria-label={`View schema for ${row.name}`}
            onClick={() => onOpenDetail(row, 'schema')}
          >
            <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="View Metadata & History"
            aria-label={`View metadata for ${row.name}`}
            onClick={() => onOpenDetail(row, 'history')}
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Medallion Dataset Explorer</CardTitle>
            <CardDescription>
              Browse Bronze, Silver, and Gold datasets, inspect schemas, and preview sample records
            </CardDescription>
          </div>

          {/* Bronze / Silver / Gold Layer Tabs */}
          <div className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-1">
            {(['Bronze', 'Silver', 'Gold'] as MedallionLayer[]).map((layer) => {
              const isSelected = selectedLayer === layer;
              const count = datasets.filter((d) => d.layer === layer).length;
              return (
                <button
                  key={layer}
                  type="button"
                  onClick={() => {
                    onLayerChange(layer);
                    setStatusFilter('all');
                  }}
                  className={cn(
                    'rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                    isSelected
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {layer} Datasets ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={`Search ${selectedLayer} datasets...`}
            ariaLabel={`Search ${selectedLayer} datasets`}
            className="w-full sm:w-64"
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={setStatusFilter}
          />
        </div>
      </CardHeader>

      <CardContent>
        <DataTable
          columns={columns}
          data={filteredDatasets}
          rowKey={(row) => row.id}
          onRowClick={(row) => onOpenDetail(row, 'preview')}
          emptyTitle={`No matching ${selectedLayer} datasets`}
          emptyDescription="Adjust your search query or status filter."
        />
      </CardContent>
    </Card>
  );
}
