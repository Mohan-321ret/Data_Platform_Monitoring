import { useEffect, useMemo, useState } from 'react';
import { Columns3, Layers, Table2 } from 'lucide-react';
import {
  EmptyState,
  FilterDropdown,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import type { DataSource, DatasetRecord, FilterOption, StatusVariant } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface DatasetExplorerProps {
  datasets: DatasetRecord[];
  sources: DataSource[];
  initialSelectedDatasetId?: string | null;
}

const QUALITY_VARIANT: Record<DatasetRecord['qualityStatus'], StatusVariant> = {
  Healthy: 'healthy',
  Warning: 'warning',
  Critical: 'critical',
};

export function DatasetExplorer({
  datasets,
  sources,
  initialSelectedDatasetId,
}: DatasetExplorerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(
    initialSelectedDatasetId ?? datasets[0]?.id ?? ''
  );

  useEffect(() => {
    if (initialSelectedDatasetId) {
      setSelectedDatasetId(initialSelectedDatasetId);
    }
  }, [initialSelectedDatasetId]);

  const sourceOptions = useMemo<FilterOption[]>(() => {
    const activeSourceIds = new Set(datasets.map((d) => d.sourceId));
    return [
      { value: 'all', label: 'All Sources', count: datasets.length },
      ...sources
        .filter((s) => activeSourceIds.has(s.id))
        .map((s) => ({
          value: s.id,
          label: s.name,
          count: datasets.filter((d) => d.sourceId === s.id).length,
        })),
    ];
  }, [datasets, sources]);

  const filteredDatasets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return datasets.filter((ds) => {
      const matchesSource = sourceFilter === 'all' || ds.sourceId === sourceFilter;
      const matchesQuery =
        !q ||
        ds.name.toLowerCase().includes(q) ||
        ds.sourceName.toLowerCase().includes(q) ||
        ds.schema.toLowerCase().includes(q) ||
        ds.columns.some((col) => col.name.toLowerCase().includes(q));
      return matchesSource && matchesQuery;
    });
  }, [datasets, searchQuery, sourceFilter]);

  const activeDataset = useMemo(
    () =>
      filteredDatasets.find((d) => d.id === selectedDatasetId) ??
      filteredDatasets[0] ??
      null,
    [filteredDatasets, selectedDatasetId]
  );

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-[var(--text-secondary)]">
            Exploring{' '}
            <strong className="font-mono font-semibold text-[var(--text-primary)]">
              {filteredDatasets.length}
            </strong>{' '}
            sample cataloged datasets across registered sources
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search dataset, schema, column..."
              ariaLabel="Search datasets"
              className="w-full sm:w-64"
            />
            <FilterDropdown
              label="Source"
              options={sourceOptions}
              selectedValue={sourceFilter}
              onSelect={setSourceFilter}
            />
          </div>
        </div>
      </Card>

      {filteredDatasets.length === 0 || !activeDataset ? (
        <Card>
          <EmptyState
            icon={Layers}
            title="No matching datasets"
            description="Adjust your search query or source filter to inspect cataloged datasets."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Dataset Selector List */}
          <Card className="lg:col-span-4">
            <CardHeader className="pb-3">
              <CardTitle>Cataloged Datasets</CardTitle>
              <CardDescription>Select a dataset to view schema &amp; sample rows</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {filteredDatasets.map((ds) => {
                const isSelected = ds.id === activeDataset.id;
                return (
                  <button
                    key={ds.id}
                    type="button"
                    onClick={() => setSelectedDatasetId(ds.id)}
                    className={cn(
                      'flex w-full flex-col gap-1 rounded-md border px-3 py-2.5 text-left transition-colors cursor-pointer',
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                        : 'border-transparent hover:bg-[var(--bg-hover)]'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-semibold text-[var(--text-primary)]">
                        {ds.name}
                      </span>
                      <StatusBadge
                        status={QUALITY_VARIANT[ds.qualityStatus]}
                        label={ds.qualityStatus}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span className="truncate">{ds.sourceName}</span>
                      <span className="font-mono tabular-nums">
                        {ds.recordCount.toLocaleString()} rows
                      </span>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Dataset Metadata + Schema + Sample Preview */}
          <div className="space-y-6 lg:col-span-8">
            {/* Metadata Header */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="font-mono text-base">
                      {activeDataset.schema}.{activeDataset.name}
                    </CardTitle>
                    <CardDescription>
                      Source: {activeDataset.sourceName} · Updated {activeDataset.lastUpdated}
                    </CardDescription>
                  </div>
                  <StatusBadge
                    status={QUALITY_VARIANT[activeDataset.qualityStatus]}
                    label={`Quality: ${activeDataset.qualityStatus}`}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-4 border-t border-[var(--border-subtle)] pt-3 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="text-[var(--text-muted)]">Approximate Rows</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                      {activeDataset.recordCount.toLocaleString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Columns</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                      {activeDataset.columns.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Schema Namespace</dt>
                    <dd className="mt-0.5 font-mono text-sm font-medium text-[var(--text-primary)]">
                      {activeDataset.schema}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Last Refreshed</dt>
                    <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                      {activeDataset.lastUpdated}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            {/* Column Schema */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Columns3 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>Schema &amp; Data Types</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-md border border-[var(--border-subtle)]">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
                        <th className="px-3 py-2 font-semibold text-[var(--text-secondary)]">
                          Column Name
                        </th>
                        <th className="px-3 py-2 font-semibold text-[var(--text-secondary)]">
                          Data Type
                        </th>
                        <th className="px-3 py-2 font-semibold text-[var(--text-secondary)]">
                          Nullable
                        </th>
                        <th className="px-3 py-2 font-semibold text-[var(--text-secondary)]">
                          Description
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {activeDataset.columns.map((col) => (
                        <tr key={col.name}>
                          <td className="px-3 py-2 font-mono font-medium text-[var(--text-primary)]">
                            {col.name}
                          </td>
                          <td className="px-3 py-2 font-mono text-[var(--accent-primary)]">
                            {col.dataType}
                          </td>
                          <td className="px-3 py-2 text-[var(--text-secondary)]">
                            {col.nullable ? 'Yes' : 'No'}
                          </td>
                          <td className="px-3 py-2 text-[var(--text-secondary)]">
                            {col.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Sample Records Preview */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Table2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>Sample Records Preview (Mock Data)</span>
                </CardTitle>
                <CardDescription>
                  Showing {activeDataset.sampleRows.length} simulated preview rows
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-md border border-[var(--border-subtle)]">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
                        {activeDataset.columns.map((col) => (
                          <th
                            key={col.name}
                            className="px-3 py-2 font-mono font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                          >
                            {col.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {activeDataset.sampleRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[var(--bg-hover)]/50">
                          {activeDataset.columns.map((col) => (
                            <td
                              key={col.name}
                              className="px-3 py-2 font-mono text-[var(--text-primary)] whitespace-nowrap"
                            >
                              {String(row[col.name] ?? '—')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
