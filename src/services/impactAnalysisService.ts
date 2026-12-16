import { simulateMockLatency } from './apiClient';
import { LINEAGE_EDGES, LINEAGE_NODES } from '@/src/mock-data/lineage';
import type {
  AffectedConsumerImpact,
  AffectedDatasetImpact,
  AffectedPipelineImpact,
  ImpactAnalysisResult,
  ImpactTriggerType,
  LineageNodeRecord,
} from '@/src/types';

export interface AnalyzeImpactInput {
  targetNodeId: string;
  triggerType: ImpactTriggerType;
  issueSummary: string;
}

/**
 * Simulated graph traversal impact engine using predefined mock dependency edges.
 * Prepared for future OpenLineage / graph database integration.
 */
class ImpactAnalysisService {
  async analyzeImpact(input: AnalyzeImpactInput): Promise<ImpactAnalysisResult> {
    const nodeMap = new Map(LINEAGE_NODES.map((n) => [n.id, n]));
    const rootNode = nodeMap.get(input.targetNodeId) ?? LINEAGE_NODES[8];

    const downstreamAdjacency = new Map<string, string[]>();
    for (const edge of LINEAGE_EDGES) {
      const arr = downstreamAdjacency.get(edge.source) ?? [];
      arr.push(edge.target);
      downstreamAdjacency.set(edge.source, arr);
    }

    const visited = new Set<string>([rootNode.id]);
    const queue: Array<{ id: string; depth: number }> = (
      downstreamAdjacency.get(rootNode.id) ?? []
    ).map((id) => ({ id, depth: 1 }));

    const downstreamNodes: Array<{ node: LineageNodeRecord; depth: number }> = [];

    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (visited.has(curr.id)) continue;
      visited.add(curr.id);

      const node = nodeMap.get(curr.id);
      if (!node) continue;

      downstreamNodes.push({ node, depth: curr.depth });
      for (const nextId of downstreamAdjacency.get(node.id) ?? []) {
        if (!visited.has(nextId)) {
          queue.push({ id: nextId, depth: curr.depth + 1 });
        }
      }
    }

    const isCriticalScenario =
      input.triggerType === 'pipeline' ||
      input.triggerType === 'quality_failure' ||
      rootNode.status === 'Critical' ||
      input.targetNodeId === 'ds-sales-raw' ||
      input.targetNodeId === 'pl-customer-silver';

    const severity: 'Critical' | 'Warning' = isCriticalScenario
      ? 'Critical'
      : 'Warning';

    const affectedDatasets: AffectedDatasetImpact[] = [];
    const affectedPipelines: AffectedPipelineImpact[] = [];
    const affectedConsumers: AffectedConsumerImpact[] = [];

    const criticalNodeIds: string[] =
      severity === 'Critical' ? [rootNode.id] : [];
    const warningNodeIds: string[] =
      severity === 'Warning' ? [rootNode.id] : [];

    for (const { node, depth } of downstreamNodes) {
      const nodeImpactSeverity: 'Critical' | 'Warning' =
        severity === 'Critical' && depth <= 2 ? 'Critical' : 'Warning';

      if (nodeImpactSeverity === 'Critical') {
        criticalNodeIds.push(node.id);
      } else {
        warningNodeIds.push(node.id);
      }

      if (
        node.category === 'bronze' ||
        node.category === 'silver' ||
        node.category === 'gold'
      ) {
        const meta = node.meta;
        affectedDatasets.push({
          nodeId: node.id,
          datasetName: node.label,
          layer: meta.kind === 'dataset' ? meta.layer : node.layerLabel,
          impactType: depth <= 2 ? 'Direct' : 'Indirect',
          dependencyLevel: depth,
          currentStatus: node.status,
          lastUpdated: meta.kind === 'dataset' ? meta.lastUpdated : 'Recently',
          impactSeverity: nodeImpactSeverity,
        });
      } else if (node.category === 'pipeline') {
        const meta = node.meta;
        affectedPipelines.push({
          nodeId: node.id,
          pipelineName: node.label,
          source: meta.kind === 'pipeline' ? meta.sourceDataset : rootNode.label,
          target: meta.kind === 'pipeline' ? meta.targetDataset : 'Downstream table',
          currentStatus: node.status,
          impactReason:
            input.triggerType === 'schema_change'
              ? `Schema change on ${rootNode.label} requires projection review`
              : `Blocked or degraded by upstream issue on ${rootNode.label}`,
          severity: nodeImpactSeverity,
        });
      } else if (node.category === 'consumer') {
        const meta = node.meta;
        affectedConsumers.push({
          nodeId: node.id,
          consumerName: node.label,
          dependentDataset:
            meta.kind === 'consumer'
              ? meta.connectedGoldDatasets.join(', ')
              : 'Gold Dataset',
          businessPurpose:
            meta.kind === 'consumer'
              ? meta.businessPurpose
              : 'Enterprise analytics consumption',
          potentialImpact:
            severity === 'Critical'
              ? 'Stale KPIs or inaccurate metric calculations until upstream issue is resolved'
              : 'New attribute unavailable in BI view until downstream schema mapping is promoted',
          status: node.status,
        });
      }
    }

    const directCount = affectedDatasets.filter(
      (d) => d.impactType === 'Direct'
    ).length;
    const indirectCount = affectedDatasets.filter(
      (d) => d.impactType === 'Indirect'
    ).length;
    const totalDepth = downstreamNodes.reduce(
      (max, entry) => Math.max(max, entry.depth),
      0
    );

    const chain = [rootNode.label].concat(
      downstreamNodes.map((entry) => entry.node.label)
    );

    const schemaCompatibilityNotes: string[] =
      input.triggerType === 'schema_change'
        ? [
            `Additive column detected on ${rootNode.label}; Silver transformation projection ignores unmapped fields unless schema enforcement is strict.`,
            'Downstream Gold models (customer_360) remain backward-compatible until customer_segment is promoted.',
          ]
        : input.triggerType === 'quality_failure'
        ? [
            'Non-numeric or invalid rows risk breaking strict DECIMAL casts in Silver standardization.',
            'Quarantine routing prevents Gold revenue totals from absorbing malformed records.',
          ]
        : [
            'Downstream consumers face freshness SLA breach while transformation execution remains blocked.',
          ];

    const recommendedSteps: string[] =
      input.triggerType === 'schema_change'
        ? [
            `Validate schema contract compatibility between ${rootNode.label} and immediate Silver transformations.`,
            'Update Silver column mapping if new attributes should flow to Gold consumers.',
            'Mark schema drift as expected once downstream contracts are verified.',
          ]
        : input.triggerType === 'pipeline'
        ? [
            `Inspect failure logs and resource bottlenecks on ${rootNode.label}.`,
            'Notify downstream Gold dataset and BI dashboard owners of potential freshness delay.',
            'Re-run blocked downstream pipelines once upstream remediation completes.',
          ]
        : [
            `Isolate and quarantine invalid records in ${rootNode.label} before Silver promotion.`,
            'Verify downstream Gold aggregations and financial reports for affected partition windows.',
            'Open an incident ticket if downstream SLA thresholds are breached.',
          ];

    const result: ImpactAnalysisResult = {
      id: `IMP-${Date.now().toString().slice(-4)}`,
      targetNodeId: rootNode.id,
      targetLabel: rootNode.label,
      triggerType: input.triggerType,
      issueSummary:
        input.issueSummary.trim() ||
        `Simulated ${input.triggerType} impact propagation from ${rootNode.label}`,
      severity,
      directlyAffectedCount: directCount,
      indirectlyAffectedCount: indirectCount,
      affectedPipelinesCount: affectedPipelines.length,
      affectedConsumersCount: affectedConsumers.length,
      totalDependencyDepth: totalDepth,
      dependencyChain: chain,
      affectedNodeIds: Array.from(visited),
      criticalNodeIds,
      warningNodeIds,
      schemaCompatibilityNotes,
      recommendedSteps,
      affectedDatasets,
      affectedPipelines,
      affectedConsumers,
    };

    return simulateMockLatency(result, 140);
  }
}

export const impactAnalysisService = new ImpactAnalysisService();
