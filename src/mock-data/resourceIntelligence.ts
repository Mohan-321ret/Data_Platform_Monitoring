import type {
  CpuMetricsState,
  DatabaseMonitoringState,
  DiskMetricsState,
  MemoryMetricsState,
  NetworkMetricsState,
  PipelineResourceCorrelation,
  PipelineResourceUsage,
  ResourceAnomaly,
  ResourceAnomalyPoint,
  ResourceBottleneck,
  ResourceHealthState,
  ResourceThresholdConfig,
  ResourceTimePoint,
  ServiceUsageItem,
  WorkerMonitoringState,
} from '@/src/types';

export const DEFAULT_RESOURCE_THRESHOLDS: ResourceThresholdConfig = {
  warningPct: 70,
  criticalPct: 85,
};

export function evaluateResourceHealth(
  pct: number,
  thresholds: ResourceThresholdConfig = DEFAULT_RESOURCE_THRESHOLDS
): ResourceHealthState {
  if (pct > thresholds.criticalPct) return 'Critical';
  if (pct >= thresholds.warningPct) return 'Warning';
  return 'Healthy';
}

export const INITIAL_RESOURCE_TIME_SERIES: ResourceTimePoint[] = [
  { time: '10:00', cpuPct: 58, memoryPct: 68, memoryGb: 10.9, diskPct: 60, diskReadMb: 180, diskWriteMb: 110, networkInMbps: 210, networkOutMbps: 145, latencyMs: 22 },
  { time: '10:08', cpuPct: 61, memoryPct: 70, memoryGb: 11.2, diskPct: 61, diskReadMb: 195, diskWriteMb: 120, networkInMbps: 225, networkOutMbps: 152, latencyMs: 24 },
  { time: '10:16', cpuPct: 64, memoryPct: 71, memoryGb: 11.4, diskPct: 61, diskReadMb: 210, diskWriteMb: 128, networkInMbps: 238, networkOutMbps: 160, latencyMs: 25 },
  { time: '10:24', cpuPct: 72, memoryPct: 75, memoryGb: 12.0, diskPct: 62, diskReadMb: 240, diskWriteMb: 148, networkInMbps: 262, networkOutMbps: 178, latencyMs: 29 },
  { time: '10:32', cpuPct: 69, memoryPct: 74, memoryGb: 11.8, diskPct: 62, diskReadMb: 224, diskWriteMb: 136, networkInMbps: 246, networkOutMbps: 168, latencyMs: 27 },
  { time: '10:40', cpuPct: 68, memoryPct: 74, memoryGb: 11.8, diskPct: 62, diskReadMb: 220, diskWriteMb: 135, networkInMbps: 250, networkOutMbps: 170, latencyMs: 28 },
];

export const INITIAL_SERVICE_USAGE: ServiceUsageItem[] = [
  { service: 'Silver Transformation', cpuPct: 88, memoryGb: 7.0, storageGb: 142, status: 'Critical' },
  { service: 'Database Service', cpuPct: 63, memoryGb: 1.5, storageGb: 88, status: 'Healthy' },
  { service: 'Gold Aggregation', cpuPct: 56, memoryGb: 1.3, storageGb: 48, status: 'Healthy' },
  { service: 'Bronze Ingestion', cpuPct: 42, memoryGb: 2.0, storageGb: 32, status: 'Healthy' },
];

export const INITIAL_CPU_STATE: CpuMetricsState = {
  currentPct: 68,
  averagePct: 65,
  peakPct: 88,
  coreCount: 32,
  spikeActive: false,
};

export const INITIAL_MEMORY_STATE: MemoryMetricsState = {
  totalGb: 16,
  usedGb: 11.8,
  availableGb: 4.2,
  utilizationPct: 74,
  peakGb: 13.4,
  pressureActive: false,
  offendingWorkload: null,
};

export const INITIAL_DISK_STATE: DiskMetricsState = {
  totalGb: 500,
  usedGb: 310,
  availableGb: 190,
  utilizationPct: 62,
  readThroughputMb: 220,
  writeThroughputMb: 135,
  growthSimulated: false,
};

export const INITIAL_NETWORK_STATE: NetworkMetricsState = {
  incomingMbps: 250,
  outgoingMbps: 170,
  throughputMbps: 420,
  packetLossPct: 0.2,
  latencyMs: 28,
  spikeActive: false,
};

export const INITIAL_DB_STATE: DatabaseMonitoringState = {
  activeConnections: 72,
  idleConnections: 18,
  maxConnections: 100,
  avgQueryTimeMs: 180,
  slowQueriesCount: 6,
  poolUtilizationPct: 72,
};

export const INITIAL_WORKER_STATE: WorkerMonitoringState = {
  totalWorkers: 24,
  activeWorkers: 18,
  idleWorkers: 5,
  failedWorkers: 1,
  queueLength: 14,
  avgTaskProcessingSec: 42,
  utilizationSeries: [
    { pool: 'Bronze Pool', active: 5, idle: 2, failed: 0 },
    { pool: 'Silver Pool', active: 7, idle: 1, failed: 1 },
    { pool: 'Gold Pool', active: 4, idle: 1, failed: 0 },
    { pool: 'Validation Pool', active: 2, idle: 1, failed: 0 },
  ],
};

export const INITIAL_PIPELINE_RESOURCE_USAGE: PipelineResourceUsage[] = [
  {
    pipelineId: 'PL-102',
    pipelineName: 'Customer Silver Transformation',
    cpuPct: 88,
    memoryGb: 7.0,
    diskIoMbPerSec: 120,
    networkMbps: 148,
    executionDurationMin: 9.8,
    status: 'Critical',
    workerNode: 'worker-silver-03',
    recordsPerMin: 42040,
  },
  {
    pipelineId: 'PL-105',
    pipelineName: 'Customer 360 Gold Aggregation',
    cpuPct: 72,
    memoryGb: 4.0,
    diskIoMbPerSec: 90,
    networkMbps: 112,
    executionDurationMin: 5.1,
    status: 'Warning',
    workerNode: 'worker-gold-01',
    recordsPerMin: 160860,
  },
  {
    pipelineId: 'PL-104',
    pipelineName: 'Inventory Silver Processing',
    cpuPct: 64,
    memoryGb: 3.4,
    diskIoMbPerSec: 84,
    networkMbps: 76,
    executionDurationMin: 6.9,
    status: 'Healthy',
    workerNode: 'worker-silver-02',
    recordsPerMin: 42620,
  },
  {
    pipelineId: 'PL-103',
    pipelineName: 'Sales Data Transformation',
    cpuPct: 56,
    memoryGb: 3.0,
    diskIoMbPerSec: 60,
    networkMbps: 95,
    executionDurationMin: 4.2,
    status: 'Healthy',
    workerNode: 'worker-silver-01',
    recordsPerMin: 130690,
  },
  {
    pipelineId: 'PL-101',
    pipelineName: 'Customer Bronze Ingestion',
    cpuPct: 42,
    memoryGb: 2.0,
    diskIoMbPerSec: 45,
    networkMbps: 68,
    executionDurationMin: 3.4,
    status: 'Healthy',
    workerNode: 'worker-bronze-01',
    recordsPerMin: 54529,
  },
  {
    pipelineId: 'PL-108',
    pipelineName: 'Transaction Validation Pipeline',
    cpuPct: 51,
    memoryGb: 2.8,
    diskIoMbPerSec: 52,
    networkMbps: 82,
    executionDurationMin: 2.3,
    status: 'Healthy',
    workerNode: 'worker-val-01',
    recordsPerMin: 300086,
  },
];

export const INITIAL_BOTTLENECKS: ResourceBottleneck[] = [
  {
    id: 'RB-1001',
    title: 'High Memory Consumption',
    resourceType: 'Memory',
    affectedPipelineOrService: 'Customer Silver Transformation',
    observedValue: '7.0 GB',
    expectedRange: '1.8 – 3.5 GB (Avg 2.0 GB)',
    severity: 'Critical',
    possibleImpacts: [
      'Pipeline execution delay',
      'Worker instability and OOM termination',
      'Increased failure probability on downstream Gold jobs',
    ],
    suggestedActions: [
      'Review transformation logic and wide broadcast join keys.',
      'Optimize memory-intensive regex/deduplication operations.',
      'Process incoming Bronze partitions in smaller batches.',
      'Increase Silver worker memory allocation if justified.',
    ],
    status: 'Open',
    detectedAt: '10:31 AM',
  },
  {
    id: 'RB-1002',
    title: 'Elevated CPU Saturation During Silver Join',
    resourceType: 'CPU',
    affectedPipelineOrService: 'Customer Silver Transformation',
    observedValue: '88% CPU',
    expectedRange: '35% – 65% CPU',
    severity: 'Critical',
    possibleImpacts: [
      'Thread starvation across co-located Silver workers',
      'Elevated task queue wait latency',
    ],
    suggestedActions: [
      'Repartition skewed customer_id hash buckets prior to join.',
      'Offload heavy string normalization into incremental micro-batches.',
    ],
    status: 'Open',
    detectedAt: '10:30 AM',
  },
  {
    id: 'RB-1003',
    title: 'Disk I/O Contention During Warehouse Lookup',
    resourceType: 'Disk',
    affectedPipelineOrService: 'Inventory Silver Processing',
    observedValue: '120 MB/s sustained write',
    expectedRange: '40 – 75 MB/s',
    severity: 'High',
    possibleImpacts: [
      'Pipeline execution time regression (+56% duration)',
      'Increased storage read wait times on vol-silver-02',
    ],
    suggestedActions: [
      'Enable Parquet predicate pushdown on warehouse_bin lookups.',
      'Compact fragmented small files in Bronze inventory partition.',
    ],
    status: 'Acknowledged',
    detectedAt: '10:14 AM',
  },
  {
    id: 'RB-1004',
    title: 'Database Connection Pool Near Saturation',
    resourceType: 'Database',
    affectedPipelineOrService: 'Database Service (Postgres Metadata + Ledger)',
    observedValue: '72 / 100 connections (72%)',
    expectedRange: '30 – 65 connections',
    severity: 'Medium',
    possibleImpacts: [
      'Slow metadata query response times (180 ms avg)',
      'Risk of connection timeouts during concurrent hourly runs',
    ],
    suggestedActions: [
      'Audit idle connection timeout settings in Airflow/worker pools.',
      'Tune slow queries flagged on ledger reconciliation views.',
    ],
    status: 'Open',
    detectedAt: '10:25 AM',
  },
];

export const INITIAL_ANOMALY_SERIES: ResourceAnomalyPoint[] = [
  { time: '09:30', value: 54, baseline: 56 },
  { time: '09:40', value: 57, baseline: 57 },
  { time: '09:50', value: 59, baseline: 58 },
  { time: '10:00', value: 62, baseline: 59 },
  { time: '10:10', value: 65, baseline: 60 },
  { time: '10:20', value: 78, baseline: 61, isAnomaly: true, anomalyLabel: 'Memory Pressure Jump' },
  { time: '10:30', value: 88, baseline: 62, isAnomaly: true, anomalyLabel: 'CPU & Heap Spike (88%)' },
  { time: '10:40', value: 68, baseline: 61 },
];

export const INITIAL_RESOURCE_ANOMALIES: ResourceAnomaly[] = [
  {
    id: 'AN-301',
    resource: 'Memory',
    title: 'Unexpected Memory Growth in Silver Executor',
    expectedValue: '2.0 GB baseline',
    observedValue: '7.0 GB peak',
    deviation: '+250%',
    detectedTime: '10:30 AM',
    severity: 'Critical',
    status: 'Active',
  },
  {
    id: 'AN-302',
    resource: 'CPU',
    title: 'Sudden CPU Spike on worker-silver-03',
    expectedValue: '55% baseline',
    observedValue: '88% peak',
    deviation: '+60%',
    detectedTime: '10:29 AM',
    severity: 'Critical',
    status: 'Active',
  },
  {
    id: 'AN-303',
    resource: 'Disk',
    title: 'Abnormal Disk Write Burst on Silver Volume',
    expectedValue: '65 MB/s',
    observedValue: '120 MB/s',
    deviation: '+84%',
    detectedTime: '10:14 AM',
    severity: 'High',
    status: 'Reviewed',
  },
  {
    id: 'AN-304',
    resource: 'Database',
    title: 'Rising Active Database Connections',
    expectedValue: '52 connections',
    observedValue: '72 connections',
    deviation: '+38%',
    detectedTime: '10:24 AM',
    severity: 'Medium',
    status: 'Active',
  },
];

export const PIPELINE_CORRELATIONS: PipelineResourceCorrelation[] = [
  {
    pipelineId: 'PL-102',
    pipelineName: 'Customer Silver Transformation',
    executionStatus: 'Failed (OOM at Silver Transformation)',
    durationDelta: '+100% (9.8m vs 4.9m baseline)',
    peakCpuPct: 88,
    peakMemoryGb: 7.0,
    failureRiskLevel: 'High',
    timeline: [
      { stageTime: '10:22', stageLabel: 'Source Connect', cpuPct: 22, memoryGb: 0.9, durationSec: 8 },
      { stageTime: '10:23', stageLabel: 'Extract', cpuPct: 54, memoryGb: 2.6, durationSec: 70 },
      { stageTime: '10:24', stageLabel: 'Bronze Write', cpuPct: 48, memoryGb: 2.4, durationSec: 46 },
      { stageTime: '10:27', stageLabel: 'Cleaning (Slow)', cpuPct: 79, memoryGb: 5.4, durationSec: 218 },
      { stageTime: '10:31', stageLabel: 'Silver Transform (Failed)', cpuPct: 88, memoryGb: 7.0, durationSec: 246 },
    ],
    relatedAlerts: [
      'PA-401: Customer Silver Transformation failed (Critical)',
      'PA-405: Upstream dependency threatens Customer 360 Gold SLA (High)',
    ],
    relatedBottlenecks: [
      'RB-1001: High Memory Consumption — 7.0 GB vs 2.0 GB avg (Critical)',
      'RB-1002: Elevated CPU Saturation — 88% on worker-silver-03 (Critical)',
    ],
    ruleBasedExplanation: [
      'Rule Match [MEM_EXHAUSTION]: Memory usage climbed from 2.4 GB to 7.0 GB during Data Cleaning and Silver Transformation, crossing the 85% critical threshold.',
      'Rule Match [CPU_CONTENTION]: Concurrent CPU saturation (88%) increased Cleaning task duration from 54s to 218s before the Silver Transform executor hit OOM.',
      'Rule Match [DOWNSTREAM_RISK]: Failure terminated EXEC-98409 at 10:31 AM and triggered SLA risk alert PA-405 on Customer 360 Gold Aggregation.',
    ],
  },
  {
    pipelineId: 'PL-104',
    pipelineName: 'Inventory Silver Processing',
    executionStatus: 'Delayed (+2.5m above SLA)',
    durationDelta: '+56% (6.9m vs 4.4m baseline)',
    peakCpuPct: 64,
    peakMemoryGb: 3.4,
    failureRiskLevel: 'Elevated',
    timeline: [
      { stageTime: '10:05', stageLabel: 'Source Connect', cpuPct: 19, memoryGb: 0.8, durationSec: 12 },
      { stageTime: '10:06', stageLabel: 'Extract', cpuPct: 45, memoryGb: 1.9, durationSec: 58 },
      { stageTime: '10:08', stageLabel: 'Cleaning (Slow)', cpuPct: 64, memoryGb: 3.4, durationSec: 175 },
      { stageTime: '10:10', stageLabel: 'Silver Transform', cpuPct: 58, memoryGb: 2.9, durationSec: 92 },
      { stageTime: '10:12', stageLabel: 'Gold Agg', cpuPct: 44, memoryGb: 1.8, durationSec: 36 },
    ],
    relatedAlerts: ['PA-403: Inventory pipeline execution time increased (Medium)'],
    relatedBottlenecks: ['RB-1003: Disk I/O Contention — 120 MB/s on vol-silver-02 (High)'],
    ruleBasedExplanation: [
      'Rule Match [DISK_WAIT]: Disk read/write contention at 120 MB/s slowed Data Cleaning to 175s despite moderate CPU (64%) and healthy memory (3.4 GB).',
      'Rule Match [NO_OOM_RISK]: Memory remained stable at 3.4 GB, allowing completion without task failure.',
    ],
  },
  {
    pipelineId: 'PL-105',
    pipelineName: 'Customer 360 Gold Aggregation',
    executionStatus: 'Success (Elevated CPU)',
    durationDelta: '+4% (5.1m vs 4.9m baseline)',
    peakCpuPct: 72,
    peakMemoryGb: 4.0,
    failureRiskLevel: 'Low',
    timeline: [
      { stageTime: '10:00', stageLabel: 'Source Connect', cpuPct: 20, memoryGb: 0.9, durationSec: 10 },
      { stageTime: '10:01', stageLabel: 'Extract', cpuPct: 48, memoryGb: 2.2, durationSec: 48 },
      { stageTime: '10:02', stageLabel: 'Silver Join', cpuPct: 68, memoryGb: 3.6, durationSec: 96 },
      { stageTime: '10:04', stageLabel: 'Gold Aggregation', cpuPct: 72, memoryGb: 4.0, durationSec: 112 },
      { stageTime: '10:05', stageLabel: 'Publish', cpuPct: 42, memoryGb: 1.7, durationSec: 40 },
    ],
    relatedAlerts: ['PA-405: Upstream dependency risk from Customer Silver (High)'],
    relatedBottlenecks: [],
    ruleBasedExplanation: [
      'Rule Match [HEALTHY_HEADROOM]: Peak CPU briefly entered the Warning band (72%) during Gold Aggregation without degrading SLA duration.',
    ],
  },
];
