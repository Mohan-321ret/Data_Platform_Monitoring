export type ResourceHealthState = 'Healthy' | 'Warning' | 'Critical';

export type ResourceType =
  | 'CPU'
  | 'Memory'
  | 'Disk'
  | 'Network'
  | 'Database'
  | 'Worker';

export type BottleneckStatus =
  | 'Open'
  | 'Acknowledged'
  | 'Incident Created'
  | 'Resolved';

export type AnomalyStatus = 'Active' | 'Reviewed' | 'Dismissed';

export interface ResourceThresholdConfig {
  warningPct: number;
  criticalPct: number;
}

export interface ResourceOverviewKPIs {
  cpuPct: number;
  memoryPct: number;
  diskPct: number;
  networkMbps: number;
  activeWorkers: number;
  dbConnections: number;
  resourceAlertsCount: number;
}

export interface ResourceTimePoint {
  time: string;
  cpuPct: number;
  memoryPct: number;
  memoryGb: number;
  diskPct: number;
  diskReadMb: number;
  diskWriteMb: number;
  networkInMbps: number;
  networkOutMbps: number;
  latencyMs: number;
}

export interface ServiceUsageItem {
  service: string;
  cpuPct: number;
  memoryGb: number;
  storageGb: number;
  status: ResourceHealthState;
}

export interface CpuMetricsState {
  currentPct: number;
  averagePct: number;
  peakPct: number;
  coreCount: number;
  spikeActive: boolean;
}

export interface MemoryMetricsState {
  totalGb: number;
  usedGb: number;
  availableGb: number;
  utilizationPct: number;
  peakGb: number;
  pressureActive: boolean;
  offendingWorkload: string | null;
}

export interface DiskMetricsState {
  totalGb: number;
  usedGb: number;
  availableGb: number;
  utilizationPct: number;
  readThroughputMb: number;
  writeThroughputMb: number;
  growthSimulated: boolean;
}

export interface NetworkMetricsState {
  incomingMbps: number;
  outgoingMbps: number;
  throughputMbps: number;
  packetLossPct: number;
  latencyMs: number;
  spikeActive: boolean;
}

export interface DatabaseMonitoringState {
  activeConnections: number;
  idleConnections: number;
  maxConnections: number;
  avgQueryTimeMs: number;
  slowQueriesCount: number;
  poolUtilizationPct: number;
}

export interface WorkerMonitoringState {
  totalWorkers: number;
  activeWorkers: number;
  idleWorkers: number;
  failedWorkers: number;
  queueLength: number;
  avgTaskProcessingSec: number;
  utilizationSeries: Array<{ pool: string; active: number; idle: number; failed: number }>;
}

export interface PipelineResourceUsage {
  pipelineId: string;
  pipelineName: string;
  cpuPct: number;
  memoryGb: number;
  diskIoMbPerSec: number;
  networkMbps: number;
  executionDurationMin: number;
  status: ResourceHealthState;
  workerNode: string;
  recordsPerMin: number;
}

export interface ResourceBottleneck {
  id: string;
  title: string;
  resourceType: ResourceType;
  affectedPipelineOrService: string;
  observedValue: string;
  expectedRange: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  possibleImpacts: string[];
  suggestedActions: string[];
  status: BottleneckStatus;
  detectedAt: string;
  linkedIncidentId?: string;
}

export interface ResourceAnomalyPoint {
  time: string;
  value: number;
  baseline: number;
  isAnomaly?: boolean;
  anomalyLabel?: string;
}

export interface ResourceAnomaly {
  id: string;
  resource: ResourceType;
  title: string;
  expectedValue: string;
  observedValue: string;
  deviation: string;
  detectedTime: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  status: AnomalyStatus;
  simulated?: boolean;
}

export interface ResourceAlertBannerItem {
  id: string;
  resource: ResourceType;
  severity: 'Critical' | 'Warning';
  message: string;
  timestamp: string;
}

export interface PipelineResourceCorrelation {
  pipelineId: string;
  pipelineName: string;
  executionStatus: string;
  durationDelta: string;
  peakCpuPct: number;
  peakMemoryGb: number;
  failureRiskLevel: 'High' | 'Elevated' | 'Low';
  timeline: Array<{
    stageTime: string;
    cpuPct: number;
    memoryGb: number;
    durationSec: number;
    stageLabel: string;
  }>;
  relatedAlerts: string[];
  relatedBottlenecks: string[];
  ruleBasedExplanation: string[];
}
