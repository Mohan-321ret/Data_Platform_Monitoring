import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Layers } from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { getTierStatusVariant } from '@/src/mock-data/dataQuality';
import type { DatasetQualityRecord, FilterOption, TableColumn } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface DatasetQualityTableProps {
  datasets: DatasetQualityRecord[];
  onInspectDataset: (dataset: DatasetQualityRecord) => void;
}

const PAGE_SIZE = 6;

export function DatasetQualityTable({
  datasets,
  onInspectDataset,
}: DatasetQualityTableProps) {
  const [search, setSearch] = useState('');
  const [layerFilter, setLayerFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [page, setPage] = useState(1);

  const layerOptions: FilterOption[] = [
    { value: 'all', label: 'All Layers', count: datasets.length },
    {
      value: 'Bronze',
      label: 'Bronze',
      count: datasets.filter((d) => d.layer === 'Bronze').length,
    },
    {
      value: 'Silver',
      label: 'Silver',
      count: datasets.filter((d) => d.layer === 'Silver').length,
    },
    {
      value: 'Gold',
      label: 'Gold',
      count: datasets.filter((d) => d.layer === 'Gold').length,
    },
  ];

  const tierOptions: FilterOption[] = [
    { value: 'all', label: 'All Tiers', count: datasets.length },
    {
      value: 'Excellent',
      label: 'Excellent (90–100)',
      count: datasets.filter((d) => d.tier === 'Excellent').length,
    },
    {
      value: 'Good',
      label: 'Good (75–89)',
      count: datasets.filter((d) => d.tier === 'Good').length,
    },
    {
      value: 'Warning',
      label: 'Warning (50–74)',
      count: datasets.filter((d) => d.tier === 'Warning').length,
    },
    {
      value: 'Critical',
      label: 'Critical (<50)',
      count: datasets.filter((d) => d.tier === 'Critical').length,
    },
  ];

  const filteredDatasets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return datasets.filter((d) => {
      if (layerFilter !== 'all' && d.layer !== layerFilter) return false;
      if (tierFilter !== 'all' && d.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        d.datasetName.toLowerCase().includes(q) ||
        d.domain.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q)
      );
    });
  }, [datasets, search, layerFilter, tierFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredDatasets.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredDatasets.slice(start, start + PAGE_SIZE);
  }, [filteredDatasets, safePage]);

  const renderScoreCell = (score: number) => (
    <span
      className={cn(
        'font-mono text-xs font-medium tabular-nums',
        score >= 90
          ? 'text-[var(--status-success)]'
          : score >= 75
          ? 'text-[var(--text-primary)]'
          : score >= 50
          ? 'text-[var(--status-warning)]'
          : 'text-[var(--status-error)]'
      )}
    >
      {score.toFixed(1)}%
    </span>
  );

  const columns: TableColumn<DatasetQualityRecord>[] = [
    {
      key: 'datasetName',
      header: 'Dataset Name',
      sortable: true,
      sortAccessor: (r) => r.datasetName,
      render: (r) => (
        <div>
          <div className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {r.datasetName}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">{r.domain}</div>
        </div>
      ),
    },
    {
      key: 'layer',
      header: 'Layer',
      sortable: true,
      sortAccessor: (r) => r.layer,
      render: (r) => (
        <span className="inline-flex items-center gap-1 rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
          <Layers className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>{r.layer}</span>
        </span>
      ),
    },
    {
      key: 'totalRecords',
      header: 'Total Records',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.totalRecords,
      render: (r) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {r.totalRecords.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'qualityScore',
      header: 'Quality Score',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.qualityScore,
      render: (r) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
          {r.qualityScore.toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'completeness',
      header: 'Completeness',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.completeness,
      render: (r) => renderScoreCell(r.completeness),
    },
    {
      key: 'uniqueness',
      header: 'Uniqueness',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.uniqueness,
      render: (r) => renderScoreCell(r.uniqueness),
    },
    {
      key: 'validity',
      header: 'Validity',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.validity,
      render: (r) => renderScoreCell(r.validity),
    },
    {
      key: 'consistency',
      header: 'Consistency',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.consistency,
      render: (r) => renderScoreCell(r.consistency),
    },
    {
      key: 'freshness',
      header: 'Freshness',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.freshness,
      render: (r) => renderScoreCell(r.freshness),
    },
    {
      key: 'tier',
      header: 'Status',
      sortable: true,
      sortAccessor: (r) => r.tier,
      render: (r) => (
        <StatusBadge status={getTierStatusVariant(r.tier)} label={r.tier} />
      ),
    },
    {
      key: 'lastChecked',
      header: 'Last Checked',
      render: (r) => (
        <span className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
          {r.lastChecked}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onInspectDataset(r);
          }}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inspect</span>
        </Button>
      ),
    },
  ];

  return (
    <section aria-labelledby="dataset-quality-explorer-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dataset-quality-explorer-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Dataset Quality Explorer
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Click any dataset row to inspect quality breakdown, warnings, trend history, and sample failed records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search dataset, domain, owner..."
            className="w-60"
          />
          <FilterDropdown
            label="Layer"
            options={layerOptions}
            selectedValue={layerFilter}
            onSelect={(v) => {
              setLayerFilter(v);
              setPage(1);
            }}
          />
          <FilterDropdown
            label="Status"
            options={tierOptions}
            selectedValue={tierFilter}
            onSelect={(v) => {
              setTierFilter(v);
              setPage(1);
            }}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={paginatedRows}
        rowKey={(row) => row.id}
        onRowClick={onInspectDataset}
        emptyTitle="No matching datasets"
        emptyDescription="Try clearing search or filter selections."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
        <span className="font-mono tabular-nums">
          Showing {filteredDatasets.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, filteredDatasets.length)} of {filteredDatasets.length} datasets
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
    </section>
  );
}
