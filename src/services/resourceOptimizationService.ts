import type {
  OptimizationExecutionRecord,
  OptimizationRecommendation,
} from '@/src/types';
import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { notificationService } from './notificationService';
import { resourceMonitoringService } from './resourceMonitoringService';

const INITIAL_OPTIMIZATIONS: OptimizationRecommendation[] = [
  {
    id: 'OPT-301',
    targetName: 'Customer Silver Transformation',
    resourceType: 'Memory',
    severity: 'High',
    issue: 'High memory consumption during Silver customer deduplication stage.',
    recommendation: 'Reduce executor heap allocation from 7 GB to 5 GB with streaming partition merge.',
    currentConfig: 'Current memory: 7.0 GB · Batch Size: 10,000 rows',
    recommendedConfig: 'Recommended memory: 5.0 GB · Batch Size: 2,500 rows',
    expectedImprovementLabel: '28% memory reduction (Estimated)',
    estimatedSavingsLabel: '~2.0 GB RAM / $145/mo (Est.)',
    requiresApproval: true,
    status: 'Pending Approval',
    beforeMetrics: [
      { label: 'Executor Memory', value: '7.0 GB' },
      { label: 'Memory Utilization', value: '88%' },
      { label: 'Avg Duration', value: '12 min' },
    ],
    afterMetrics: [
      { label: 'Executor Memory', value: '5.0 GB' },
      { label: 'Memory Utilization', value: '64%' },
      { label: 'Avg Duration', value: '5 min' },
    ],
    comments: [],
  },
  {
    id: 'OPT-302',
    targetName: 'Sales Bronze Ingestion',
    resourceType: 'Pipeline',
    severity: 'Medium',
    issue: 'Inefficient batch processing causing micro-batch queue stalls during morning spikes.',
    recommendation: 'Optimize micro-batch size and enable adaptive coalescing.',
    currentConfig: 'Current batch size: 1,000 rows · Sequential IO',
    recommendedConfig: 'Recommended batch size: 4,000 rows · Adaptive coalescing',
    expectedImprovementLabel: '20% execution speedup (Estimated)',
    estimatedSavingsLabel: '~18% worker compute time (Est.)',
    requiresApproval: true,
    status: 'Approved',
    beforeMetrics: [
      { label: 'Execution Duration', value: '6m 20s' },
      { label: 'CPU Utilization', value: '74%' },
    ],
    afterMetrics: [
      { label: 'Execution Duration', value: '5m 02s' },
      { label: 'CPU Utilization', value: '59%' },
    ],
    comments: [
      {
        id: 'optc-1',
        author: 'Sarah Wilson',
        timestamp: '2026-12-16 09:40 UTC',
        text: 'Approved for next simulated maintenance window.',
      },
    ],
  },
  {
    id: 'OPT-303',
    targetName: 'Inventory Gold Aggregation',
    resourceType: 'Compute',
    severity: 'High',
    issue: 'Excessive database query time on full-table SKU rollup joins.',
    recommendation: 'Optimize query execution using pre-clustered Z-order partitioning.',
    currentConfig: 'Full scan join · Partition pruning disabled',
    recommendedConfig: 'Z-order on sku_id & warehouse_region',
    expectedImprovementLabel: '35% query latency reduction (Estimated)',
    estimatedSavingsLabel: '~32% vCPU cycle savings (Est.)',
    requiresApproval: true,
    status: 'Pending Approval',
    beforeMetrics: [
      { label: 'Query Latency', value: '9m 40s' },
      { label: 'CPU Peak', value: '82%' },
    ],
    afterMetrics: [
      { label: 'Query Latency', value: '6m 15s' },
      { label: 'CPU Peak', value: '58%' },
    ],
    comments: [],
  },
  {
    id: 'OPT-304',
    targetName: 'Customer Database',
    resourceType: 'Database',
    severity: 'Medium',
    issue: 'High database connection utilization (72 / 100 active connections).',
    recommendation: 'Enable PgBouncer transaction-level connection pooling optimization.',
    currentConfig: 'Direct client sessions · Max pool: 100',
    recommendedConfig: 'Transaction pooling · Multiplexed pool: 45',
    expectedImprovementLabel: '40% connection overhead drop (Estimated)',
    estimatedSavingsLabel: '~27 idle connections reclaimed (Est.)',
    requiresApproval: false,
    status: 'Approved',
    beforeMetrics: [
      { label: 'Active Connections', value: '72 / 100' },
      { label: 'Wait Queue', value: '18 ms' },
    ],
    afterMetrics: [
      { label: 'Active Connections', value: '43 / 100' },
      { label: 'Wait Queue', value: '4 ms' },
    ],
    comments: [],
  },
  {
    id: 'OPT-305',
    targetName: 'Storage Management',
    resourceType: 'Storage',
    severity: 'Low',
    issue: 'Increasing raw data storage in Bronze Parquet landing zone (78% full).',
    recommendation: 'Apply 90-day cold archival and ZSTD compaction retention policies.',
    currentConfig: 'Retain all raw snapshots indefinitely · Snappy',
    recommendedConfig: '90-day warm / cold tiering · ZSTD compression',
    expectedImprovementLabel: '24% storage footprint savings (Estimated)',
    estimatedSavingsLabel: '~120 GB lakehouse storage (Est.)',
    requiresApproval: false,
    status: 'Pending Approval',
    beforeMetrics: [
      { label: 'Disk Utilization', value: '78% (390 GB)' },
      { label: 'Monthly Growth', value: '+28 GB' },
    ],
    afterMetrics: [
      { label: 'Disk Utilization', value: '59% (295 GB)' },
      { label: 'Monthly Growth', value: '+14 GB' },
    ],
    comments: [],
  },
];

const INITIAL_EXECUTION_HISTORY: OptimizationExecutionRecord[] = [
  {
    id: 'OPTX-101',
    recommendationId: 'OPT-299',
    targetName: 'Marketing Attribution Sync',
    resourceType: 'Pipeline',
    executedAt: '2026-12-15 16:10 UTC',
    approvedBy: 'Sarah Wilson',
    status: 'Simulated Success',
    beforeSummary: 'Memory 79% · Duration 7m 10s',
    afterSummary: 'Memory 61% · Duration 4m 50s',
  },
];

export interface ResourceOptimizationSnapshot {
  kpis: {
    opportunities: number;
    estimatedSavingsPct: number;
    capacityImprovementPct: number;
    pendingApprovals: number;
    completedOptimizations: number;
  };
  recommendations: OptimizationRecommendation[];
  history: OptimizationExecutionRecord[];
}

class ResourceOptimizationService {
  private recommendations: OptimizationRecommendation[] =
    INITIAL_OPTIMIZATIONS.map((r) => ({
      ...r,
      beforeMetrics: [...r.beforeMetrics],
      afterMetrics: [...r.afterMetrics],
      comments: [...r.comments],
    }));
  private history: OptimizationExecutionRecord[] =
    INITIAL_EXECUTION_HISTORY.map((h) => ({ ...h }));

  private buildSnapshot(): ResourceOptimizationSnapshot {
    const pendingApprovals = this.recommendations.filter(
      (r) => r.status === 'Pending Approval'
    ).length;
    const completed = this.history.length;
    return {
      kpis: {
        opportunities: this.recommendations.filter((r) => r.status !== 'Rejected').length,
        estimatedSavingsPct: 27,
        capacityImprovementPct: 31,
        pendingApprovals,
        completedOptimizations: completed,
      },
      recommendations: this.recommendations.map((r) => ({
        ...r,
        comments: [...r.comments],
      })),
      history: [...this.history],
    };
  }

  async getSnapshot(): Promise<ResourceOptimizationSnapshot> {
    return simulateMockLatency(this.buildSnapshot(), 70);
  }

  async approveRecommendation(
    id: string,
    comment?: string,
    actor = 'Sarah Wilson'
  ): Promise<ResourceOptimizationSnapshot> {
    let targetName = id;
    this.recommendations = this.recommendations.map((r) => {
      if (r.id !== id) return r;
      targetName = r.targetName;
      const nextComments = comment?.trim()
        ? [
            {
              id: `optc-${Date.now()}`,
              author: actor,
              timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
              text: comment.trim(),
            },
            ...r.comments,
          ]
        : r.comments;
      return { ...r, status: 'Approved', comments: nextComments };
    });

    auditService.logEvent({
      user: actor,
      action: 'Optimization recommendation approved',
      actionType: 'Approve',
      module: 'Resource Optimization',
      resource: `${id} (${targetName})`,
      description: `Approved resource optimization proposal for ${targetName}.`,
    });

    return simulateMockLatency(this.buildSnapshot(), 70);
  }

  async rejectRecommendation(
    id: string,
    comment: string,
    actor = 'Sarah Wilson'
  ): Promise<ResourceOptimizationSnapshot> {
    let targetName = id;
    this.recommendations = this.recommendations.map((r) => {
      if (r.id !== id) return r;
      targetName = r.targetName;
      return {
        ...r,
        status: 'Rejected',
        comments: [
          {
            id: `optc-${Date.now()}`,
            author: actor,
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
            text: `Rejected: ${comment.trim() || 'Deferred by operator.'}`,
          },
          ...r.comments,
        ],
      };
    });

    auditService.logEvent({
      user: actor,
      action: 'Optimization recommendation rejected',
      actionType: 'Reject',
      module: 'Resource Optimization',
      resource: `${id} (${targetName})`,
      description: `Rejected optimization ${id}: ${comment.trim() || 'Deferred.'}`,
      status: 'Warning',
    });

    return simulateMockLatency(this.buildSnapshot(), 70);
  }

  async addComment(
    id: string,
    text: string,
    author = 'Admin User'
  ): Promise<ResourceOptimizationSnapshot> {
    if (!text.trim()) return simulateMockLatency(this.buildSnapshot(), 40);
    this.recommendations = this.recommendations.map((r) =>
      r.id === id
        ? {
            ...r,
            comments: [
              {
                id: `optc-${Date.now()}`,
                author,
                timestamp:
                  new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
                text: text.trim(),
              },
              ...r.comments,
            ],
          }
        : r
    );
    return simulateMockLatency(this.buildSnapshot(), 50);
  }

  async executeSimulatedOptimization(
    id: string,
    actor = 'Platform Engineer'
  ): Promise<ResourceOptimizationSnapshot> {
    const target = this.recommendations.find((r) => r.id === id);
    if (!target) {
      throw new Error(`Optimization ${id} not found.`);
    }
    if (target.requiresApproval && target.status !== 'Approved') {
      throw new Error('Human approval is required before executing this optimization.');
    }

    // Apply simulated resource optimization directly to Resource Monitoring Intelligence!
    await resourceMonitoringService.applyOptimizationImprovement(target.resourceType);

    this.recommendations = this.recommendations.map((r) =>
      r.id === id ? { ...r, status: 'Executed' } : r
    );

    const execRecord: OptimizationExecutionRecord = {
      id: `OPTX-${102 + this.history.length}`,
      recommendationId: target.id,
      targetName: target.targetName,
      resourceType: target.resourceType,
      executedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      approvedBy: target.comments[0]?.author ?? 'Policy Governance Check',
      status: 'Simulated Success',
      beforeSummary: target.beforeMetrics.map((m) => `${m.label}: ${m.value}`).join(' · '),
      afterSummary: target.afterMetrics.map((m) => `${m.label}: ${m.value}`).join(' · '),
    };
    this.history = [execRecord, ...this.history];

    auditService.logEvent({
      user: actor,
      action: 'Optimization simulation executed',
      actionType: 'Execute',
      module: 'Resource Optimization',
      resource: `${target.id} (${target.targetName})`,
      description: `Simulated ${target.recommendation} -> ${execRecord.afterSummary}`,
    });

    notificationService.pushNotification({
      title: `Resource optimization completed (${target.targetName})`,
      message: `Simulated efficiency update applied (${target.expectedImprovementLabel}). Resource Intelligence metrics updated.`,
      severity: 'success',
      category: 'Resource Optimization',
      targetPath: '/resource-intelligence',
    });

    return simulateMockLatency(this.buildSnapshot(), 120);
  }
}

export const resourceOptimizationService = new ResourceOptimizationService();
