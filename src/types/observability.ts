import type { MedallionLayer } from './dataEngineering';

export type ObservabilityDateRange = '1h' | '6h' | '24h' | '7d' | 'custom';

export type ObservabilityPipelineStatus =
  | 'Running'
  | 'Success'
  | 'Failed'
  | 'Queued'
  | 'Delayed';

export type TaskExecutionStatus =
  | 'Success'
  | 'Running'
  | 'Failed'
  | 'Slow'
  | 'Pending';

export type LogLevel = 'INFO' | 'WARNING' | 'ERROR' | 'DEBUG';

export type ObservabilitySeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export type PipelineAlertStatus =
  | 'Active'
  | 'Acknowledged'
  | 'Resolved'
  | 'Incident Created';

export interface ObservabilityOverviewMetrics {
  totalPipelines: number;
  runningPipelines: number;
  successfulToday: number;
  failedToday: number;
  avgExecutionMinutes: number;
  successRatePct: number;
  activeAlertsCount: number;
  deltas: {
    total: string;
    running: string;
    successful: string;
    failed: string;
    avgDuration: string;
    successRate: string;
    alerts: string;
  };
}

export interface PipelineTaskExecution {
  id: string;
  order: number;
  taskName: string;
  status: TaskExecutionStatus;
  startTime: string;
  endTime: string;
  durationSec: number;
  recordsRead: number;
  recordsWritten: number;
  recordsRejected: number;
  cpuPct: number;
  memoryGb: number;
  errorDetails?: string;
}

export interface PipelineRunHistoryEntry {
  executionId: string;
  startedAt: string;
  durationMinutes: number;
  status: ObservabilityPipelineStatus;
  recordsProcessed: number;
  errorCount: number;
}

export interface MonitoredPipeline {
  id: string;
  name: string;
  source: string;
  targetLayer: MedallionLayer;
  owner: string;
  schedule: string;
  status: ObservabilityPipelineStatus;
  startTime: string;
  durationMinutes: number;
  recordsProcessed: number;
  successRate: number;
  cpuUsagePct: number;
  memoryUsageGb: number;
  errorCount: number;
  lastExecution: string;
  latestExecutionId: string;
  tasks: PipelineTaskExecution[];
  history: PipelineRunHistoryEntry[];
}

export interface PipelineDurationPoint {
  day: string;
  avgMinutes: number;
  p95Minutes: number;
}

export interface PipelineSuccessFailPoint {
  label: string;
  successful: number;
  failed: number;
}

export interface PipelineThroughputPoint {
  time: string;
  recordsPerMin: number;
}

export interface PipelineComparisonItem {
  pipelineName: string;
  avgDurationMin: number;
  successRate: number;
  recordsProcessedK: number;
  failureCount: number;
}

export interface PipelineLogEntry {
  id: string;
  timestamp: string;
  dateBucket: string;
  pipelineId: string;
  pipelineName: string;
  taskName: string;
  level: LogLevel;
  message: string;
  executionId: string;
  details: string;
}

export interface PipelineAlertItem {
  id: string;
  pipelineId: string;
  pipelineName: string;
  alertType: 'Execution Failure' | 'SLA Delay' | 'Duration Regression' | 'Throughput Drop';
  severity: ObservabilitySeverity;
  description: string;
  detectedTime: string;
  status: PipelineAlertStatus;
  recommendedAction: string;
  linkedIncidentId?: string;
}
