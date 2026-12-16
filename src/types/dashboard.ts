import type { StatusVariant } from './common';

export type DateRangeKey = '24h' | '7d' | '30d' | 'custom';

export interface CustomDateRange {
  startDate: string;
  endDate: string;
}

export interface TrustBreakdownItem {
  id: string;
  label: string;
  score: number;
  previousScore: number;
  targetPath: string;
  status: StatusVariant;
}

export interface TrustScoreData {
  overallScore: number;
  previousScore: number;
  statusLabel: string;
  statusVariant: StatusVariant;
  breakdown: TrustBreakdownItem[];
}

export interface PlatformKpiMetric {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  delta: string;
  trendDirection: 'up' | 'down' | 'neutral';
  status: StatusVariant;
  targetPath: string;
  iconKey:
    | 'total-pipelines'
    | 'healthy-pipelines'
    | 'failed-pipelines'
    | 'active-incidents'
    | 'quality-score'
    | 'infra-health';
}

export type PipelineExecutionStatus = 'Running' | 'Successful' | 'Failed' | 'Queued';

export interface PipelineStatusSlice {
  name: PipelineExecutionStatus;
  count: number;
  color: string;
}

export interface PipelineTrendPoint {
  label: string;
  successful: number;
  failed: number;
  total: number;
}

export interface PipelineExecutionRecord {
  id: string;
  pipelineName: string;
  source: string;
  status: PipelineExecutionStatus;
  startTime: string;
  durationSeconds: number;
  durationFormatted: string;
  recordsProcessed: number;
  owner: string;
  slaTarget: string;
  notes: string;
}

export interface QualityTrendPoint {
  label: string;
  score: number;
  passRate: number;
}

export interface QualityIssueBreakdown {
  id: string;
  label: string;
  count: number;
  percentage: number;
}

export interface QualityAlertRecord {
  id: string;
  dataset: string;
  issueType: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  detectedAt: string;
  status: 'Open' | 'Investigating' | 'Resolved';
}

export interface DataQualityOverviewData {
  overallScore: number;
  totalDatasets: number;
  datasetsWithIssues: number;
  totalValidationFailures: number;
  trend: QualityTrendPoint[];
  issueBreakdown: QualityIssueBreakdown[];
  recentAlerts: QualityAlertRecord[];
}

export interface ResourceMetricCardData {
  id: 'cpu' | 'memory' | 'disk' | 'network';
  label: string;
  currentValue: string;
  numericPercent: number;
  peakValue: string;
  averageValue: string;
  status: StatusVariant;
  statusLabel: string;
}

export interface ResourceTrendPoint {
  label: string;
  cpu: number;
  memory: number;
  disk: number;
  networkMbps: number;
}

export interface ResourceBottleneckAlert {
  id: string;
  pipelineName: string;
  summary: string;
  currentMemoryGb: number;
  historicalAvgGb: number;
  riskLevel: 'High' | 'Critical' | 'Medium';
  clusterNode: string;
  detectedAt: string;
  recommendation: string;
}

export interface ResourceIntelligenceOverviewData {
  metrics: ResourceMetricCardData[];
  trend: ResourceTrendPoint[];
  bottleneck: ResourceBottleneckAlert;
}

export interface PredictiveInsight {
  id: string;
  category:
    | 'Pipeline Failure Prediction'
    | 'Resource Consumption Forecast'
    | 'Data Volume Forecast'
    | 'Anomaly Detection';
  headline: string;
  summary: string;
  confidenceLabel: string;
  confidencePercent: number;
  riskVariant: StatusVariant;
  affectedAsset: string;
  predictedAt: string;
  modelName: string;
  contributingFactors: string[];
  recommendedAction: string;
}

export interface IncidentSummary {
  id: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  affectedComponent: string;
  status: 'Investigating' | 'Open' | 'Recovery Pending' | 'Resolved';
  timestamp: string;
}

export interface PlatformActivityEvent {
  id: string;
  type:
    | 'pipeline_completed'
    | 'schema_drift'
    | 'resource_anomaly'
    | 'recovery_approved'
    | 'quality_completed';
  description: string;
  timestamp: string;
  moduleLabel: string;
  modulePath: string;
}

export interface DashboardSnapshot {
  dateRange: DateRangeKey;
  lastUpdated: string;
  trustScore: TrustScoreData;
  kpis: PlatformKpiMetric[];
  pipelineDistribution: PipelineStatusSlice[];
  pipelineTrend: PipelineTrendPoint[];
  pipelineExecutions: PipelineExecutionRecord[];
  dataQuality: DataQualityOverviewData;
  resourceIntelligence: ResourceIntelligenceOverviewData;
  predictions: PredictiveInsight[];
  incidents: IncidentSummary[];
  activities: PlatformActivityEvent[];
}
