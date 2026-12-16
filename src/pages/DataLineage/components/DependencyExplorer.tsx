import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronRight, GitFork } from 'lucide-react';
import { FilterDropdown, StatusBadge } from '@/src/components/common';
import type {
  DependencyNodeItem,
  DependencyTraversalResult,
  FilterOption,
  LineageNodeRecord,
  StatusVariant,
} from '@/src/types';

interface DependencyExplorerProps {
  nodes: LineageNodeRecord[];
  selectedDatasetId: string;
  upstream: DependencyTraversalResult;
  downstream: DependencyTraversalResult;
  onSelectDatasetId: (id: string) => void;
  onJumpToNode: (nodeId: string) => void;
}

const STATUS_TO_VARIANT: Record<LineageNodeRecord['status'], StatusVariant> = {
  Healthy: 'healthy',
  Warning: 'warning',
  Critical: 'critical',
};

export function DependencyExplorer({
  nodes,
  selectedDatasetId,
  upstream,
  downstream,
  onSelectDatasetId,
  onJumpToNode,
}: DependencyExplorerProps) {
  const [expandedLevels, setExpandedLevels] = useState<Record<string, boolean>>({
    'up-1': true,
    'up-2': true,
    'down-1': true,
    'down-2': true,
  });

  const datasetNodes = useMemo(
    () =>
      nodes.filter(
        (n) =>
          n.category === 'bronze' ||
          n.category === 'silver' ||
          n.category === 'gold'
      ),
    [nodes]
  );

  const options: FilterOption[] = datasetNodes.map((n) => ({
    value: n.id,
    label: `${n.label} (${n.layerLabel})`,
  }));

  const groupByDepth = (items: DependencyNodeItem[]) => {
    const map = new Map<number, DependencyNodeItem[]>();
    for (const item of items) {
      const list = map.get(item.depth) ?? [];
      list.push(item);
      map.set(item.depth, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  };

  const upstreamGroups = groupByDepth(upstream.items);
  const downstreamGroups = groupByDepth(downstream.items);

  const affectedPipelines = downstream.items.filter(
    (i) => i.category === 'pipeline'
  ).length;
  const affectedDatasets = downstream.items.filter(
    (i) =>
      i.category === 'bronze' ||
      i.category === 'silver' ||
      i.category === 'gold'
  ).length;
  const affectedConsumers = downstream.items.filter(
    (i) => i.category === 'consumer'
  ).length;

  const toggleGroup = (key: string) => {
    setExpandedLevels((prev) => ({ ...prev, [key]: !(prev[key] ?? true) }));
  };

  return (
    <section aria-labelledby="dl-dependency-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dl-dependency-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Upstream &amp; Downstream Dependency Explorer
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Trace direct and indirect provenance paths feeding into and consuming from any medallion dataset.
          </p>
        </div>

        <FilterDropdown
          label="Dataset"
          options={options}
          selectedValue={selectedDatasetId}
          onSelect={onSelectDatasetId}
        />
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Upstream Depth</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
            {upstream.maxDepth} hops
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Upstream Nodes</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
            {upstream.items.length}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Downstream Datasets</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[var(--accent-primary)]">
            {affectedDatasets}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Affected Pipelines</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
            {affectedPipelines}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[var(--text-muted)]">Business Consumers</div>
          <div className="mt-1 font-mono text-lg font-semibold text-[var(--status-warning)]">
            {affectedConsumers}
          </div>
        </div>
      </div>

      {/* Upstream & Downstream Expandable Trees */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Upstream Tree */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <span className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
              <GitFork className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Upstream Dependencies ({upstream.items.length})</span>
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Sources → {upstream.rootNode.label}
            </span>
          </div>

          {upstream.chainLabels.length > 1 && (
            <div className="mb-3 flex flex-wrap items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2 font-mono text-[11px] text-[var(--text-secondary)]">
              {upstream.chainLabels.map((lbl, idx) => (
                <span key={`${lbl}-${idx}`} className="inline-flex items-center gap-1">
                  <span className={idx === upstream.chainLabels.length - 1 ? 'font-semibold text-[var(--accent-primary)]' : ''}>
                    {lbl}
                  </span>
                  {idx < upstream.chainLabels.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                </span>
              ))}
            </div>
          )}

          {upstreamGroups.length === 0 ? (
            <p className="text-[var(--text-muted)]">No upstream dependencies.</p>
          ) : (
            <div className="space-y-2">
              {upstreamGroups.map(([depth, items]) => {
                const key = `up-${depth}`;
                const isOpen = expandedLevels[key] ?? true;
                return (
                  <div key={key} className="rounded border border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => toggleGroup(key)}
                      className="flex w-full items-center justify-between bg-[var(--bg-surface-elevated)]/40 px-3 py-2 font-medium text-[var(--text-primary)] cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        {isOpen ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                        <span>
                          Depth {depth} ({depth === 1 ? 'Direct Upstream' : 'Indirect Upstream'})
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {items.length} nodes
                      </span>
                    </button>
                    {isOpen && (
                      <div className="divide-y divide-[var(--border-subtle)]">
                        {items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onJumpToNode(item.id)}
                            className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[var(--bg-hover)]/50 cursor-pointer"
                          >
                            <div>
                              <div className="font-semibold text-[var(--text-primary)]">
                                {item.label}
                              </div>
                              <div className="font-mono text-[11px] text-[var(--text-muted)]">
                                {item.layerLabel} • {item.relationType}
                              </div>
                            </div>
                            <StatusBadge
                              status={STATUS_TO_VARIANT[item.status]}
                              label={item.status}
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Downstream Tree */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <span className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
              <GitFork className="h-4 w-4 text-[var(--status-warning)]" aria-hidden="true" />
              <span>Downstream Dependencies ({downstream.items.length})</span>
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {downstream.rootNode.label} → Consumers
            </span>
          </div>

          {downstream.chainLabels.length > 1 && (
            <div className="mb-3 flex flex-wrap items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2 font-mono text-[11px] text-[var(--text-secondary)]">
              {downstream.chainLabels.map((lbl, idx) => (
                <span key={`${lbl}-${idx}`} className="inline-flex items-center gap-1">
                  <span className={idx === 0 ? 'font-semibold text-[var(--accent-primary)]' : ''}>
                    {lbl}
                  </span>
                  {idx < downstream.chainLabels.length - 1 && (
                    <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
                  )}
                </span>
              ))}
            </div>
          )}

          {downstreamGroups.length === 0 ? (
            <p className="text-[var(--text-muted)]">No downstream consumers.</p>
          ) : (
            <div className="space-y-2">
              {downstreamGroups.map(([depth, items]) => {
                const key = `down-${depth}`;
                const isOpen = expandedLevels[key] ?? true;
                return (
                  <div key={key} className="rounded border border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => toggleGroup(key)}
                      className="flex w-full items-center justify-between bg-[var(--bg-surface-elevated)]/40 px-3 py-2 font-medium text-[var(--text-primary)] cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        {isOpen ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                        <span>
                          Depth {depth} ({depth === 1 ? 'Direct Downstream' : 'Indirect Downstream'})
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {items.length} nodes
                      </span>
                    </button>
                    {isOpen && (
                      <div className="divide-y divide-[var(--border-subtle)]">
                        {items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onJumpToNode(item.id)}
                            className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[var(--bg-hover)]/50 cursor-pointer"
                          >
                            <div>
                              <div className="font-semibold text-[var(--text-primary)]">
                                {item.label}
                              </div>
                              <div className="font-mono text-[11px] text-[var(--text-muted)]">
                                {item.layerLabel} • {item.relationType}
                              </div>
                            </div>
                            <StatusBadge
                              status={STATUS_TO_VARIANT[item.status]}
                              label={item.status}
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
