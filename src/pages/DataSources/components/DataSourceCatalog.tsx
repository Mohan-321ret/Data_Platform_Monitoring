import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Database,
  Eye,
  FileSpreadsheet,
  FileText,
  Globe,
  Pencil,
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
  ConnectionStatus,
  DataSource,
  DataSourceType,
  FilterOption,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface DataSourceCatalogProps {
  sources: DataSource[];
  onViewDetails: (source: DataSource) => void;
  onEditSource: (source: DataSource) => void;
  onDeleteSource: (source: DataSource) => void;
}

const STATUS_VARIANT: Record<ConnectionStatus, StatusVariant> = {
  Connected: 'healthy',
  Imported: 'info',
  Disconnected: 'warning',
  Error: 'critical',
  Paused: 'neutral',
};

const TYPE_ICONS: Record<DataSourceType, typeof Database> = {
  PostgreSQL: Database,
  MySQL: Database,
  'REST API': Globe,
  CSV: FileText,
  Excel: FileSpreadsheet,
};

const PAGE_SIZE = 8;

function getLocationLabel(source: DataSource): string {
  if (source.type === 'REST API') {
    return source.endpoint || source.baseUrl || '—';
  }
  if (source.type === 'CSV' || source.type === 'Excel') {
    return source.fileName || '—';
  }
  if (source.host) {
    return source.port ? `${source.host}:${source.port}` : source.host;
  }
  return '—';
}

export function DataSourceCatalog({
  sources,
  onViewDetails,
  onEditSource,
  onDeleteSource,
}: DataSourceCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const typeOptions = useMemo<FilterOption[]>(() => {
    const types: DataSourceType[] = ['PostgreSQL', 'MySQL', 'REST API', 'CSV', 'Excel'];
    return [
      { value: 'all', label: 'All Types', count: sources.length },
      ...types.map((t) => ({
        value: t,
        label: t,
        count: sources.filter((s) => s.type === t).length,
      })),
    ];
  }, [sources]);

  const statusOptions = useMemo<FilterOption[]>(() => {
    const statuses: ConnectionStatus[] = [
      'Connected',
      'Imported',
      'Disconnected',
      'Error',
      'Paused',
    ];
    return [
      { value: 'all', label: 'All Statuses', count: sources.length },
      ...statuses.map((st) => ({
        value: st,
        label: st,
        count: sources.filter((s) => s.status === st).length,
      })),
    ];
  }, [sources]);

  const filteredSources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sources.filter((source) => {
      const matchesType = typeFilter === 'all' || source.type === typeFilter;
      const matchesStatus = statusFilter === 'all' || source.status === statusFilter;
      const location = getLocationLabel(source).toLowerCase();
      const matchesSearch =
        !q ||
        source.name.toLowerCase().includes(q) ||
        source.type.toLowerCase().includes(q) ||
        location.includes(q) ||
        (source.database ?? '').toLowerCase().includes(q);
      return matchesType && matchesStatus && matchesSearch;
    });
  }, [sources, searchQuery, typeFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredSources.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedSources = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSources.slice(start, start + PAGE_SIZE);
  }, [filteredSources, safePage]);

  const columns: TableColumn<DataSource>[] = [
    {
      key: 'name',
      header: 'Source Name',
      sortable: true,
      sortAccessor: (row) => row.name,
      render: (row) => {
        const Icon = TYPE_ICONS[row.type];
        return (
          <div className="flex items-center gap-2.5 min-w-[180px]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="truncate font-medium text-[var(--text-primary)]">
                {row.name}
              </div>
              {row.database && (
                <div className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                  db: {row.database}
                </div>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: 'type',
      header: 'Source Type',
      sortable: true,
      sortAccessor: (row) => row.type,
      render: (row) => (
        <span className="text-xs font-medium text-[var(--text-secondary)] whitespace-nowrap">
          {row.type}
        </span>
      ),
    },
    {
      key: 'location',
      header: 'Host / Endpoint',
      sortable: true,
      sortAccessor: (row) => getLocationLabel(row),
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-secondary)] break-all">
          {getLocationLabel(row)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Connection Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={STATUS_VARIANT[row.status]} label={row.status} />
      ),
    },
    {
      key: 'datasetCount',
      header: 'Datasets',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.datasetCount,
      render: (row) => (
        <span className="font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">
          {String(row.datasetCount).padStart(2, '0')}
        </span>
      ),
    },
    {
      key: 'lastSyncedAt',
      header: 'Last Synchronized',
      sortable: true,
      sortAccessor: (row) => row.lastSyncedAt,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
          {row.lastSyncedAt}
        </span>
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
            title={`View details for ${row.name}`}
            aria-label={`View details for ${row.name}`}
            onClick={() => onViewDetails(row)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title={`Edit configuration for ${row.name}`}
            aria-label={`Edit configuration for ${row.name}`}
            onClick={() => onEditSource(row)}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title={`Delete ${row.name}`}
            aria-label={`Delete ${row.name}`}
            onClick={() => onDeleteSource(row)}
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
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Data Source Catalog</CardTitle>
            <CardDescription>
              Registered relational databases, REST endpoints, and ingested file datasets
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val);
                setPage(1);
              }}
              placeholder="Search name, host, database..."
              ariaLabel="Search data sources"
              className="w-full sm:w-60"
            />
            <FilterDropdown
              label="Type"
              options={typeOptions}
              selectedValue={typeFilter}
              onSelect={(val) => {
                setTypeFilter(val);
                setPage(1);
              }}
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
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <DataTable
          columns={columns}
          data={paginatedSources}
          rowKey={(row) => row.id}
          onRowClick={onViewDetails}
          emptyTitle="No matching data sources"
          emptyDescription="Try clearing your search or filters, or register a new data source."
        />

        <div className="flex flex-col gap-2 pt-1 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono tabular-nums">
            Showing{' '}
            {filteredSources.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filteredSources.length)} of{' '}
            {filteredSources.length} sources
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
