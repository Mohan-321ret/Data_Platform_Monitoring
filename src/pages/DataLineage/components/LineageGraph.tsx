import { useEffect, useMemo, useState } from 'react';
import {
  Background,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  ArrowDownRight,
  ArrowUpLeft,
  GitFork,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FilterDropdown, SearchInput } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FilterOption,
  ImpactAnalysisResult,
  LineageEdgeRecord,
  LineageNodeCategory,
  LineageNodeRecord,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { LineageEdge, type LineageFlowEdge } from './LineageEdge';
import { LineageNode, type LineageFlowNode } from './LineageNode';

export type LineageHighlightMode = 'connected' | 'upstream' | 'downstream';

interface LineageGraphProps {
  nodes: LineageNodeRecord[];
  edges: LineageEdgeRecord[];
  selectedNodeId: string | null;
  highlightMode: LineageHighlightMode;
  impactResult?: ImpactAnalysisResult | null;
  onSelectNode: (nodeId: string | null) => void;
  onChangeHighlightMode: (mode: LineageHighlightMode) => void;
  compactHeightClass?: string;
}

const NODE_TYPES = { lineageNode: LineageNode };
const EDGE_TYPES = { lineageEdge: LineageEdge };

function collectReachable(
  startId: string,
  edges: LineageEdgeRecord[],
  direction: 'upstream' | 'downstream'
): Set<string> {
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    const k = direction === 'downstream' ? e.source : e.target;
    const v = direction === 'downstream' ? e.target : e.source;
    const list = adj.get(k) ?? [];
    list.push(v);
    adj.set(k, list);
  }
  const visited = new Set<string>([startId]);
  const queue = [...(adj.get(startId) ?? [])];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    for (const next of adj.get(curr) ?? []) {
      if (!visited.has(next)) queue.push(next);
    }
  }
  return visited;
}

function LineageGraphInner({
  nodes,
  edges,
  selectedNodeId,
  highlightMode,
  impactResult,
  onSelectNode,
  onChangeHighlightMode,
  compactHeightClass = 'h-[580px]',
}: LineageGraphProps) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [scopeMode, setScopeMode] = useState<'full' | 'selected'>('full');

  const categoryOptions: FilterOption[] = [
    { value: 'all', label: 'All Node Types', count: nodes.length },
    { value: 'source', label: 'Source Systems', count: nodes.filter((n) => n.category === 'source').length },
    { value: 'pipeline', label: 'Pipelines', count: nodes.filter((n) => n.category === 'pipeline').length },
    { value: 'bronze', label: 'Bronze Datasets', count: nodes.filter((n) => n.category === 'bronze').length },
    { value: 'silver', label: 'Silver Datasets', count: nodes.filter((n) => n.category === 'silver').length },
    { value: 'gold', label: 'Gold Datasets', count: nodes.filter((n) => n.category === 'gold').length },
    { value: 'consumer', label: 'Consumers', count: nodes.filter((n) => n.category === 'consumer').length },
  ];

  const highlightedNodeIds = useMemo(() => {
    if (impactResult) {
      return new Set(impactResult.affectedNodeIds);
    }
    if (!selectedNodeId) return null;
    const up = collectReachable(selectedNodeId, edges, 'upstream');
    const down = collectReachable(selectedNodeId, edges, 'downstream');
    if (highlightMode === 'upstream') return up;
    if (highlightMode === 'downstream') return down;
    return new Set([...up, ...down]);
  }, [selectedNodeId, edges, highlightMode, impactResult]);

  const searchQuery = search.trim().toLowerCase();

  const visibleRawNodes = useMemo(() => {
    return nodes.filter((n) => {
      if (categoryFilter !== 'all' && n.category !== (categoryFilter as LineageNodeCategory)) {
        return false;
      }
      if (scopeMode === 'selected' && highlightedNodeIds && !highlightedNodeIds.has(n.id)) {
        return false;
      }
      return true;
    });
  }, [nodes, categoryFilter, scopeMode, highlightedNodeIds]);

  const visibleNodeIdSet = useMemo(
    () => new Set(visibleRawNodes.map((n) => n.id)),
    [visibleRawNodes]
  );

  const flowNodes: LineageFlowNode[] = useMemo(() => {
    return visibleRawNodes.map((n) => {
      const matchesSearch =
        searchQuery.length > 0 &&
        (n.label.toLowerCase().includes(searchQuery) ||
          n.domain.toLowerCase().includes(searchQuery) ||
          n.layerLabel.toLowerCase().includes(searchQuery));

      let impactHighlight: 'Critical' | 'Warning' | 'Healthy' | 'Unaffected' | undefined;
      if (impactResult) {
        if (impactResult.criticalNodeIds.includes(n.id)) {
          impactHighlight = 'Critical';
        } else if (impactResult.warningNodeIds.includes(n.id)) {
          impactHighlight = 'Warning';
        } else {
          impactHighlight = 'Unaffected';
        }
      }

      const isHighlighted = impactResult
        ? impactResult.affectedNodeIds.includes(n.id)
        : highlightedNodeIds
        ? highlightedNodeIds.has(n.id)
        : matchesSearch;

      const isDimmed = impactResult
        ? !impactResult.affectedNodeIds.includes(n.id)
        : searchQuery.length > 0
        ? !matchesSearch
        : Boolean(highlightedNodeIds && !highlightedNodeIds.has(n.id));

      return {
        id: n.id,
        type: 'lineageNode',
        position: n.position,
        selected: n.id === selectedNodeId,
        data: {
          nodeId: n.id,
          label: n.label,
          category: n.category,
          layerLabel: n.layerLabel,
          status: n.status,
          domain: n.domain,
          subtitle: n.subtitle,
          highlighted: isHighlighted,
          dimmed: isDimmed,
          impactHighlight,
          upstreamCount: edges.filter((e) => e.target === n.id).length,
          downstreamCount: edges.filter((e) => e.source === n.id).length,
        },
      };
    });
  }, [visibleRawNodes, searchQuery, impactResult, highlightedNodeIds, selectedNodeId, edges]);

  const flowEdges: LineageFlowEdge[] = useMemo(() => {
    return edges
      .filter((e) => visibleNodeIdSet.has(e.source) && visibleNodeIdSet.has(e.target))
      .map((e) => {
        let impactSeverity: 'Critical' | 'Warning' | 'Unaffected' | undefined;
        if (impactResult) {
          const srcAffected = impactResult.affectedNodeIds.includes(e.source);
          const tgtAffected = impactResult.affectedNodeIds.includes(e.target);
          if (srcAffected && tgtAffected) {
            impactSeverity =
              impactResult.criticalNodeIds.includes(e.target) ||
              impactResult.criticalNodeIds.includes(e.source)
                ? 'Critical'
                : 'Warning';
          } else {
            impactSeverity = 'Unaffected';
          }
        }

        const isHighlighted = impactResult
          ? impactSeverity === 'Critical' || impactSeverity === 'Warning'
          : Boolean(
              highlightedNodeIds &&
                highlightedNodeIds.has(e.source) &&
                highlightedNodeIds.has(e.target)
            );

        const isDimmed = impactResult
          ? impactSeverity === 'Unaffected'
          : Boolean(highlightedNodeIds && !isHighlighted);

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          type: 'lineageEdge',
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 16,
            height: 16,
            color:
              impactSeverity === 'Critical'
                ? 'var(--status-error)'
                : impactSeverity === 'Warning'
                ? 'var(--status-warning)'
                : isHighlighted
                ? 'var(--accent-primary)'
                : 'var(--border-strong)',
          },
          data: {
            edgeId: e.id,
            relationLabel: e.relationLabel,
            highlighted: isHighlighted,
            dimmed: isDimmed,
            impactSeverity,
          },
        };
      });
  }, [edges, visibleNodeIdSet, impactResult, highlightedNodeIds]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void fitView({ padding: 0.14, duration: 250 });
    }, 60);
    return () => window.clearTimeout(t);
  }, [scopeMode, categoryFilter, impactResult, fitView]);

  return (
    <div className="space-y-3">
      {/* Graph Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Highlight node in graph..."
            className="w-52"
          />
          <FilterDropdown
            label="Filter"
            options={categoryOptions}
            selectedValue={categoryFilter}
            onSelect={setCategoryFilter}
          />
          <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setScopeMode('full')}
              className={cn(
                'rounded px-2.5 py-1 font-medium transition-colors cursor-pointer',
                scopeMode === 'full'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              Full Lineage
            </button>
            <button
              type="button"
              disabled={!selectedNodeId && !impactResult}
              onClick={() => setScopeMode('selected')}
              className={cn(
                'rounded px-2.5 py-1 font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                scopeMode === 'selected'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              Selected Lineage
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {selectedNodeId && !impactResult && (
            <>
              <Button
                variant={highlightMode === 'connected' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onChangeHighlightMode('connected')}
              >
                <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Connected</span>
              </Button>
              <Button
                variant={highlightMode === 'upstream' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onChangeHighlightMode('upstream')}
              >
                <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upstream</span>
              </Button>
              <Button
                variant={highlightMode === 'downstream' ? 'default' : 'outline'}
                size="sm"
                onClick={() => onChangeHighlightMode('downstream')}
              >
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Downstream</span>
              </Button>
            </>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch('');
              setCategoryFilter('all');
              setScopeMode('full');
              onSelectNode(null);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom in"
            onClick={() => void zoomIn({ duration: 150 })}
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom out"
            onClick={() => void zoomOut({ duration: 150 })}
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Fit graph to screen"
            onClick={() => void fitView({ padding: 0.14, duration: 200 })}
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* React Flow Canvas */}
      <div
        className={cn(
          'w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]',
          compactHeightClass
        )}
      >
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          onNodeClick={(_, node) => onSelectNode(node.id)}
          onPaneClick={() => onSelectNode(null)}
          fitView
          fitViewOptions={{ padding: 0.14 }}
          minZoom={0.25}
          maxZoom={1.75}
          nodesDraggable={false}
          nodesConnectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="var(--border-subtle)" gap={20} size={1} />
          <MiniMap
            pannable
            zoomable
            className="!border !border-[var(--border-subtle)] !bg-[var(--bg-surface)]"
            nodeColor="var(--accent-primary)"
            maskColor="rgba(15, 23, 42, 0.55)"
          />
        </ReactFlow>
      </div>
    </div>
  );
}

export function LineageGraph(props: LineageGraphProps) {
  return (
    <ReactFlowProvider>
      <LineageGraphInner {...props} />
    </ReactFlowProvider>
  );
}
