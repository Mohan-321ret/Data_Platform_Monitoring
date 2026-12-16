import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FilterOption,
  LineageEdgeRecord,
  LineageNodeRecord,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface LineageSearchProps {
  nodes: LineageNodeRecord[];
  edges: LineageEdgeRecord[];
  onSelectNodeAndJump: (nodeId: string) => void;
}

const STATUS_TO_VARIANT: Record<LineageNodeRecord['status'], StatusVariant> = {
  Healthy: 'healthy',
  Warning: 'warning',
  Critical: 'critical',
};

const CATEGORY_LABELS: Record<LineageNodeRecord['category'], string> = {
  source: 'Source System',
  pipeline: 'Pipeline',
  bronze: 'Bronze Dataset',
  silver: 'Silver Dataset',
  gold: 'Gold Dataset',
  consumer: 'Business Consumer',
};

function matchesNodeMeta(node: LineageNodeRecord, query: string): boolean {
  const { meta } = node;
  if (meta.kind === 'dataset') {
    return (
      meta.source.toLowerCase().includes(query) ||
      meta.columns.some((col) => col.toLowerCase().includes(query))
    );
  }
  if (meta.kind === 'pipeline') {
    return (
      meta.sourceDataset.toLowerCase().includes(query) ||
      meta.targetDataset.toLowerCase().includes(query)
    );
  }
  if (meta.kind === 'source') {
    return (
      meta.sourceType.toLowerCase().includes(query) ||
      meta.relatedPipelines.some((p) => p.toLowerCase().includes(query))
    );
  }
  if (meta.kind === 'consumer') {
    return (
      meta.businessPurpose.toLowerCase().includes(query) ||
      meta.connectedGoldDatasets.some((ds) => ds.toLowerCase().includes(query))
    );
  }
  return false;
}

export function LineageSearch({
  nodes,
  edges,
  onSelectNodeAndJump,
}: LineageSearchProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [layerFilter, setLayerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [domainFilter, setDomainFilter] = useState('all');

  const dependencyCounts = useMemo(() => {
    const counts = new Map<string, { up: number; down: number }>();
    for (const node of nodes) {
      counts.set(node.id, { up: 0, down: 0 });
    }
    for (const edge of edges) {
      const src = counts.get(edge.source);
      if (src) src.down += 1;
      const tgt = counts.get(edge.target);
      if (tgt) tgt.up += 1;
    }
    return counts;
  }, [nodes, edges]);

  const typeOptions: FilterOption[] = [
    { value: 'all', label: 'All Node Types', count: nodes.length },
    { value: 'source', label: 'Source System', count: nodes.filter((n) => n.category === 'source').length },
    { value: 'pipeline', label: 'Pipeline', count: nodes.filter((n) => n.category === 'pipeline').length },
    { value: 'bronze', label: 'Bronze Dataset', count: nodes.filter((n) => n.category === 'bronze').length },
    { value: 'silver', label: 'Silver Dataset', count: nodes.filter((n) => n.category === 'silver').length },
    { value: 'gold', label: 'Gold Dataset', count: nodes.filter((n) => n.category === 'gold').length },
    { value: 'consumer', label: 'Business Consumer', count: nodes.filter((n) => n.category === 'consumer').length },
  ];

  const layerOptions: FilterOption[] = useMemo(() => {
    const uniqueLayers = Array.from(new Set(nodes.map((n) => n.layerLabel)));
    return [
      { value: 'all', label: 'All Layers', count: nodes.length },
      ...uniqueLayers.map((layer) => ({
        value: layer,
        label: layer,
        count: nodes.filter((n) => n.layerLabel === layer).length,
      })),
    ];
  }, [nodes]);

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All Statuses', count: nodes.length },
    { value: 'Healthy', label: 'Healthy', count: nodes.filter((n) => n.status === 'Healthy').length },
    { value: 'Warning', label: 'Warning', count: nodes.filter((n) => n.status === 'Warning').length },
    { value: 'Critical', label: 'Critical', count: nodes.filter((n) => n.status === 'Critical').length },
  ];

  const domainOptions: FilterOption[] = useMemo(() => {
    const domains = Array.from(new Set(nodes.map((n) => n.domain))).sort();
    return [
      { value: 'all', label: 'All Domains', count: nodes.length },
      ...domains.map((domain) => ({
        value: domain,
        label: domain,
        count: nodes.filter((n) => n.domain === domain).length,
      })),
    ];
  }, [nodes]);

  const filteredNodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return nodes.filter((node) => {
      if (typeFilter !== 'all' && node.category !== typeFilter) return false;
      if (layerFilter !== 'all' && node.layerLabel !== layerFilter) return false;
      if (statusFilter !== 'all' && node.status !== statusFilter) return false;
      if (domainFilter !== 'all' && node.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        node.label.toLowerCase().includes(q) ||
        node.domain.toLowerCase().includes(q) ||
        node.layerLabel.toLowerCase().includes(q) ||
        node.subtitle.toLowerCase().includes(q) ||
        matchesNodeMeta(node, q)
      );
    });
  }, [nodes, query, typeFilter, layerFilter, statusFilter, domainFilter]);

  const columns: TableColumn<LineageNodeRecord>[] = [
    {
      key: 'label',
      header: 'Object Name',
      sortable: true,
      sortAccessor: (row) => row.label,
      render: (row) => (
        <div>
          <div className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {row.label}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">{row.subtitle}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Node Type',
      sortable: true,
      sortAccessor: (row) => row.category,
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {CATEGORY_LABELS[row.category]}
        </span>
      ),
    },
    {
      key: 'layerLabel',
      header: 'Layer',
      sortable: true,
      sortAccessor: (row) => row.layerLabel,
      render: (row) => (
        <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
          {row.layerLabel}
        </span>
      ),
    },
    {
      key: 'domain',
      header: 'Domain',
      sortable: true,
      sortAccessor: (row) => row.domain,
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">{row.domain}</span>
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
      key: 'dependencies',
      header: 'Dependencies',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => {
        const c = dependencyCounts.get(row.id);
        return (c?.up ?? 0) + (c?.down ?? 0);
      },
      render: (row) => {
        const c = dependencyCounts.get(row.id) ?? { up: 0, down: 0 };
        return (
          <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
            {c.up} in / {c.down} out
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onSelectNodeAndJump(row.id);
          }}
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Locate in Graph</span>
        </Button>
      ),
    },
  ];

  return (
    <section aria-labelledby="dl-search-heading" className="space-y-4">
      <div>
        <h2
          id="dl-search-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Global Lineage Search &amp; Catalog Filter
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Search across source systems, pipelines, medallion datasets, column names, and BI consumers. Selecting any result focuses the graph and opens node details.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search datasets, pipelines, sources, or columns (e.g. customer_name)..."
            className="w-72"
          />
          <FilterDropdown
            label="Node Type"
            options={typeOptions}
            selectedValue={typeFilter}
            onSelect={setTypeFilter}
          />
          <FilterDropdown
            label="Layer"
            options={layerOptions}
            selectedValue={layerFilter}
            onSelect={setLayerFilter}
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={setStatusFilter}
          />
          <FilterDropdown
            label="Domain"
            options={domainOptions}
            selectedValue={domainFilter}
            onSelect={setDomainFilter}
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-mono tabular-nums">
            {filteredNodes.length} of {nodes.length} objects
          </span>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredNodes}
        rowKey={(row) => row.id}
        onRowClick={(row) => onSelectNodeAndJump(row.id)}
        emptyTitle="No lineage objects match your filters"
        emptyDescription="Clear or broaden your search query, layer, or domain filter."
      />
    </section>
  );
}
