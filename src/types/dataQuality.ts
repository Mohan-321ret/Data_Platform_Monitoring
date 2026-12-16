import type { MedallionLayer } from './dataEngineering';

export type QualityTier = 'Excellent' | 'Good' | 'Warning' | 'Critical';

export type QualityDimensionKey =
  | 'completeness'
  | 'uniqueness'
  | 'validity'
  | 'consistency'
  | 'freshness';

export type QualityRuleType =
  | 'Not Null'
  | 'Unique'
  | 'Regex / Format'
  | 'Range'
  | 'Accepted Values'
  | 'Referential Integrity'
  | 'Freshness'
  | 'Custom Expression';

export type QualitySeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export type FailureWorkflowStatus = 'Open' | 'Investigating' | 'Resolved';

export type SchemaChangeType =
  | 'Column Added'
  | 'Column Removed'
  | 'Data Type Changed'
  | 'Column Renamed'
  | 'Nullable Constraint Changed'
  | 'Unexpected Column Change';

export type SchemaDriftStatus =
  | 'Pending Review'
  | 'Acknowledged'
  | 'Marked Expected'
  | 'Incident Created';

export type AlertWorkflowStatus = 'Active' | 'Acknowledged' | 'Resolved';

export interface QualityOverviewMetrics {
  overallScore: number;
  overallDelta: string;
  totalMonitored: number;
  totalMonitoredDelta: string;
  healthyDatasets: number;
  healthyDelta: string;
  warningDatasets: number;
  warningDelta: string;
  criticalDatasets: number;
  criticalDelta: string;
  rulesExecutedToday: number;
  rulesExecutedDelta: string;
  failuresToday: number;
  failuresDelta: string;
}

export interface QualityModuleTrendPoint {
  date: string;
  overallScore: number;
  completeness: number;
  validity: number;
  trustScore: number;
  failuresCount: number;
}

export interface QualityDistributionBucket {
  tier: QualityTier;
  rangeLabel: string;
  count: number;
  percentage: number;
}

export interface DatasetQualityWarning {
  id: string;
  message: string;
  severity: QualitySeverity;
  column: string;
}

export interface DatasetRecentCheck {
  id: string;
  ruleName: string;
  dimension: QualityDimensionKey;
  passed: boolean;
  recordsChecked: number;
  failedRecords: number;
  executedAt: string;
}

export interface DatasetQualityRecord {
  id: string;
  datasetName: string;
  layer: MedallionLayer;
  owner: string;
  domain: string;
  totalRecords: number;
  qualityScore: number;
  completeness: number;
  uniqueness: number;
  validity: number;
  consistency: number;
  freshness: number;
  tier: QualityTier;
  lastChecked: string;
  slaMinutes: number;
  failedRuleCount: number;
  warnings: DatasetQualityWarning[];
  affectedColumns: string[];
  trend7d: Array<{ day: string; score: number }>;
  recentChecks: DatasetRecentCheck[];
  sampleProblematicRecords: Array<Record<string, string | number | null>>;
}

export interface QualityDimensionDetail {
  key: QualityDimensionKey;
  name: string;
  description: string;
  weightPercent: number;
  score: number;
  previousScore: number;
  failureCount: number;
  affectedColumnsCount: number;
  affectedColumnsSample: string[];
  affectedDatasets: Array<{ datasetName: string; score: number; issues: number }>;
  topChecks: Array<{ ruleName: string; passRate: number; failures: number }>;
}

export interface ColumnProfile {
  columnName: string;
  dataType: 'STRING' | 'INTEGER' | 'DECIMAL' | 'DATE' | 'TIMESTAMP' | 'BOOLEAN';
  nullable: boolean;
  nullCount: number;
  nullPercentage: number;
  distinctCount: number;
  uniqueCount: number;
  duplicateCount: number;
  completenessPct: number;
  minValue: string;
  maxValue: string;
  avgValue: string;
  topValues: Array<{ label: string; count: number }>;
}

export interface DatasetProfile {
  datasetId: string;
  datasetName: string;
  layer: MedallionLayer;
  rowCount: number;
  columnCount: number;
  totalNullValues: number;
  duplicateRecords: number;
  uniqueKeyRatio: number;
  distinctValuesTotal: number;
  lastProfiledAt: string;
  columns: ColumnProfile[];
  dataTypeBreakdown: Array<{ type: string; count: number }>;
}

export interface QualityRule {
  id: string;
  name: string;
  datasetName: string;
  columnName: string;
  ruleType: QualityRuleType;
  dimension: QualityDimensionKey;
  expression: string;
  thresholdPct: number;
  severity: QualitySeverity;
  enabled: boolean;
  lastStatus: 'Passed' | 'Failed';
  passRate: number;
  passedCount: number;
  failedCount: number;
  lastRunAt: string;
  description: string;
}

export interface RuleExecutionResult {
  ruleId: string;
  ruleName: string;
  datasetName: string;
  executedAt: string;
  durationMs: number;
  recordsEvaluated: number;
  passedCount: number;
  failedCount: number;
  passRate: number;
  status: 'Passed' | 'Failed';
  sampleFailedValues: Array<{ rowRef: string; actualValue: string; expected: string }>;
}

export interface QualityFailure {
  id: string;
  datasetName: string;
  layer: MedallionLayer;
  ruleId: string;
  ruleName: string;
  dimension: QualityDimensionKey;
  failedRecords: number;
  severity: QualitySeverity;
  detectedAt: string;
  status: FailureWorkflowStatus;
  owner: string;
  description: string;
  affectedColumns: string[];
  expectedValue: string;
  actualObserved: string;
  businessImpact: string;
  suggestedAction: string;
  sampleFailedRecords: Array<Record<string, string | number | null>>;
}

export interface SchemaColumnDef {
  name: string;
  dataType: string;
  nullable: boolean;
  description: string;
  changeTag?: SchemaChangeType;
  previousDataType?: string;
  previousName?: string;
  previousNullable?: boolean;
}

export interface SchemaSnapshotVersion {
  version: string;
  capturedAt: string;
  columns: SchemaColumnDef[];
  note: string;
}

export interface DatasetSchemaIntelligence {
  datasetName: string;
  layer: MedallionLayer;
  previousVersion: string;
  currentVersion: string;
  driftStatus: 'Clean' | 'Drift Detected';
  driftSeverity: QualitySeverity | 'None';
  lastScannedAt: string;
  previousColumns: SchemaColumnDef[];
  currentColumns: SchemaColumnDef[];
  historyVersions: SchemaSnapshotVersion[];
}

export interface SchemaDriftEvent {
  id: string;
  datasetName: string;
  changeType: SchemaChangeType;
  columnName: string;
  previousValue: string;
  newValue: string;
  severity: QualitySeverity;
  detectedAt: string;
  status: SchemaDriftStatus;
  impactSummary: string;
  simulated?: boolean;
  linkedIncidentId?: string;
}

export interface TrustScoreSummary {
  overallTrustScore: number;
  previousTrustScore: number;
  formulaDescription: string;
  dimensionContributions: Array<{
    dimension: string;
    weightPct: number;
    rawScore: number;
    weightedPoints: number;
  }>;
}

export interface QualityAlert {
  id: string;
  title: string;
  datasetName: string;
  category: 'Quality Failure' | 'Schema Drift' | 'Freshness SLA' | 'Rule Threshold';
  severity: QualitySeverity;
  detectedAt: string;
  status: AlertWorkflowStatus;
  message: string;
  recommendedAction: string;
  owner: string;
}
