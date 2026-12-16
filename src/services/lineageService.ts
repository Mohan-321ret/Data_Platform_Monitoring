import { simulateMockLatency } from './apiClient';
import {
  COLUMN_LINEAGE_MAPPINGS,
  INITIAL_LINEAGE_HEALTH_ISSUES,
  INITIAL_LINEAGE_HISTORY,
  LINEAGE_ACTIVITY_7D,
  LINEAGE_EDGES,
  LINEAGE_HEALTH_SUMMARY,
  LINEAGE_NODES,
  LINEAGE_OVERVIEW_KPIS,
} from '@/src/mock-data/lineage';
import type {
  ColumnLineageMapping,
  DependencyNodeItem,
  DependencyTraversalResult,
  LineageActivityPoint,
  LineageEdgeRecord,
  LineageHealthIssue,
  LineageHealthIssueStatus,
  LineageHealthSummary,
  LineageHistoryEvent,
  LineageNodeRecord,
  LineageOverviewKPIs,
} from '@/src/types';

function traverseGraph(
  startNodeId: string,
  direction: 'upstream' | 'downstream'
): DependencyTraversalResult {
  const nodeMap = new Map(LINEAGE_NODES.map((n) => [n.id, n]));
  const rootNode = nodeMap.get(startNodeId) ?? LINEAGE_NODES[0];

  const adjacency = new Map<string, string[]>();
  for (const edge of LINEAGE_EDGES) {
    const key = direction === 'downstream' ? edge.source : edge.target;
    const val = direction === 'downstream' ? edge.target : edge.source;
    const list = adjacency.get(key) ?? [];
    list.push(val);
    adjacency.set(key, list);
  }

  const visited = new Set<string>([rootNode.id]);
  const queue: Array<{ id: string; depth: number; parentId: string }> = (
    adjacency.get(rootNode.id) ?? []
  ).map((id) => ({ id, depth: 1, parentId: rootNode.id }));

  const items: DependencyNodeItem[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current.id)) continue;
    visited.add(current.id);

    const node = nodeMap.get(current.id);
    if (!node) continue;

    items.push({
      id: node.id,
      label: node.label,
      category: node.category,
      layerLabel: node.layerLabel,
      status: node.status,
      depth: current.depth,
      relationType: current.depth === 1 ? 'Direct' : 'Indirect',
      parentId: current.parentId,
    });

    const nextIds = adjacency.get(node.id) ?? [];
    for (const nextId of nextIds) {
      if (!visited.has(nextId)) {
        queue.push({ id: nextId, depth: current.depth + 1, parentId: node.id });
      }
    }
  }

  const maxDepth = items.reduce((max, item) => Math.max(max, item.depth), 0);
  const orderedLabels =
    direction === 'upstream'
      ? [...items].reverse().map((i) => i.label).concat(rootNode.label)
      : [rootNode.label].concat(items.map((i) => i.label));

  return {
    rootNode,
    items,
    maxDepth,
    chainLabels: orderedLabels,
  };
}

/**
 * Service abstraction prepared for future OpenLineage / Marquez backend API integration.
 */
class LineageService {
  private healthIssues: LineageHealthIssue[] = INITIAL_LINEAGE_HEALTH_ISSUES.map(
    (i) => ({ ...i })
  );
  private history: LineageHistoryEvent[] = INITIAL_LINEAGE_HISTORY.map((h) => ({
    ...h,
  }));

  async getOverview(): Promise<{
    kpis: LineageOverviewKPIs;
    activity7d: LineageActivityPoint[];
  }> {
    return simulateMockLatency(
      {
        kpis: {
          ...LINEAGE_OVERVIEW_KPIS,
          activeLineageAlerts: this.healthIssues.filter((i) => i.status === 'Open').length + 3,
        },
        activity7d: LINEAGE_ACTIVITY_7D,
      },
      90
    );
  }

  async getLineageGraph(): Promise<{
    nodes: LineageNodeRecord[];
    edges: LineageEdgeRecord[];
  }> {
    return simulateMockLatency(
      {
        nodes: LINEAGE_NODES.map((n) => ({ ...n })),
        edges: LINEAGE_EDGES.map((e) => ({ ...e })),
      },
      90
    );
  }

  async getNodeDetails(nodeId: string): Promise<{
    node: LineageNodeRecord;
    upstream: DependencyTraversalResult;
    downstream: DependencyTraversalResult;
  }> {
    const node =
      LINEAGE_NODES.find((n) => n.id === nodeId) ?? LINEAGE_NODES[0];
    return simulateMockLatency(
      {
        node,
        upstream: traverseGraph(node.id, 'upstream'),
        downstream: traverseGraph(node.id, 'downstream'),
      },
      60
    );
  }

  async getUpstreamDependencies(nodeId: string): Promise<DependencyTraversalResult> {
    return simulateMockLatency(traverseGraph(nodeId, 'upstream'), 70);
  }

  async getDownstreamDependencies(nodeId: string): Promise<DependencyTraversalResult> {
    return simulateMockLatency(traverseGraph(nodeId, 'downstream'), 70);
  }

  async getColumnLineage(
    datasetId?: string,
    columnName?: string
  ): Promise<ColumnLineageMapping[]> {
    const filtered = COLUMN_LINEAGE_MAPPINGS.filter((m) => {
      if (datasetId && m.sourceDatasetId !== datasetId) return false;
      if (columnName && m.sourceColumn !== columnName) return false;
      return true;
    });
    return simulateMockLatency(
      filtered.length > 0 ? filtered : COLUMN_LINEAGE_MAPPINGS,
      70
    );
  }

  async getLineageHistory(): Promise<LineageHistoryEvent[]> {
    return simulateMockLatency([...this.history], 80);
  }

  async getLineageHealth(): Promise<{
    summary: LineageHealthSummary;
    issues: LineageHealthIssue[];
  }> {
    return simulateMockLatency(
      {
        summary: LINEAGE_HEALTH_SUMMARY,
        issues: [...this.healthIssues],
      },
      80
    );
  }

  async updateHealthIssueStatus(
    id: string,
    status: LineageHealthIssueStatus
  ): Promise<{
    summary: LineageHealthSummary;
    issues: LineageHealthIssue[];
  }> {
    this.healthIssues = this.healthIssues.map((issue) => {
      if (issue.id === id) {
        return {
          ...issue,
          status,
          linkedIncidentId:
            status === 'Incident Created'
              ? issue.linkedIncidentId ?? `INC-${4700 + this.healthIssues.length}`
              : issue.linkedIncidentId,
        };
      }
      return issue;
    });
    return this.getLineageHealth();
  }
}

export const lineageService = new LineageService();
