export type LineageNodeCategory =
  | 'source'
  | 'pipeline'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'consumer';

export type LineageHealthStatus = 'Healthy' | 'Warning' | 'Critical';

export type ImpactSeverity = 'Critical' | 'Warning' | 'Healthy' | 'Unaffected';

export type LineageFlowNodeData = {
  nodeId: string;
  label: string;
  category: LineageNodeCategory;
  layerLabel: string;
  status: LineageHealthStatus;
  domain: string;
  subtitle: string;
  highlighted?: boolean;
  dimmed?: boolean;
  impactHighlight?: ImpactSeverity;
  upstreamCount: number;
  downstreamCount: number;
};

export type LineageEdgeData = {
  edgeId: string;
  relationLabel?: string;
  highlighted?: boolean;
  dimmed?: boolean;
  impactSeverity?: ImpactSeverity;
};

export interface SourceNodeDetails {
  kind: 'source';
  sourceType: string;
  connectionStatus: LineageHealthStatus;
  endpointPlaceholder: string;
  datasetCount: number;
  lastIngestionTime: string;
  relatedPipelines: string[];
}

export interface PipelineNodeDetails {
  kind: 'pipeline';
  pipelineStatus: LineageHealthStatus;
  sourceDataset: string;
  targetDataset: string;
  executionSchedule: string;
  lastExecution: string;
  successRatePct: number;
  avgExecutionMin: number;
  relatedIncidents: string[];
}

export interface DatasetNodeDetails {
  kind: 'dataset';
  layer: 'Bronze' | 'Silver' | 'Gold';
  source: string;
  recordCount: number;
  columnCount: number;
  qualityScorePct: number;
  lastUpdated: string;
  schemaVersion: string;
  columns: string[];
}

export interface ConsumerNodeDetails {
  kind: 'consumer';
  consumerType: string;
  connectedGoldDatasets: string[];
  lastRefresh: string;
  businessPurpose: string;
  dependencyStatus: LineageHealthStatus;
}

export type LineageNodeMeta =
  | SourceNodeDetails
  | PipelineNodeDetails
  | DatasetNodeDetails
  | ConsumerNodeDetails;

export interface LineageNodeRecord {
  id: string;
  label: string;
  category: LineageNodeCategory;
  layerLabel: string;
  status: LineageHealthStatus;
  domain: string;
  subtitle: string;
  position: { x: number; y: number };
  meta: LineageNodeMeta;
}

export interface LineageEdgeRecord {
  id: string;
  source: string;
  target: string;
  relationLabel?: string;
}

export interface LineageOverviewKPIs {
  totalDataSources: number;
  totalDatasets: number;
  totalPipelines: number;
  totalRelationships: number;
  bronzeDatasets: number;
  silverDatasets: number;
  goldDatasets: number;
  activeLineageAlerts: number;
}

export interface LineageActivityPoint {
  day: string;
  changes: number;
  newLinks: number;
}

export interface DependencyNodeItem {
  id: string;
  label: string;
  category: LineageNodeCategory;
  layerLabel: string;
  status: LineageHealthStatus;
  depth: number;
  relationType: 'Direct' | 'Indirect';
  parentId?: string;
}

export interface DependencyTraversalResult {
  rootNode: LineageNodeRecord;
  items: DependencyNodeItem[];
  maxDepth: number;
  chainLabels: string[];
}

export type ImpactTriggerType =
  | 'dataset'
  | 'pipeline'
  | 'source'
  | 'schema_change'
  | 'quality_failure';

export interface ImpactScenarioPreset {
  id: string;
  label: string;
  triggerType: ImpactTriggerType;
  targetNodeId: string;
  issueSummary: string;
}

export interface AffectedDatasetImpact {
  nodeId: string;
  datasetName: string;
  layer: string;
  impactType: 'Direct' | 'Indirect';
  dependencyLevel: number;
  currentStatus: LineageHealthStatus;
  lastUpdated: string;
  impactSeverity: 'Critical' | 'Warning';
}

export interface AffectedPipelineImpact {
  nodeId: string;
  pipelineName: string;
  source: string;
  target: string;
  currentStatus: LineageHealthStatus;
  impactReason: string;
  severity: 'Critical' | 'Warning';
}

export interface AffectedConsumerImpact {
  nodeId: string;
  consumerName: string;
  dependentDataset: string;
  businessPurpose: string;
  potentialImpact: string;
  status: LineageHealthStatus;
}

export interface ImpactAnalysisResult {
  id: string;
  targetNodeId: string;
  targetLabel: string;
  triggerType: ImpactTriggerType;
  issueSummary: string;
  severity: 'Critical' | 'Warning';
  directlyAffectedCount: number;
  indirectlyAffectedCount: number;
  affectedPipelinesCount: number;
  affectedConsumersCount: number;
  totalDependencyDepth: number;
  dependencyChain: string[];
  affectedNodeIds: string[];
  criticalNodeIds: string[];
  warningNodeIds: string[];
  schemaCompatibilityNotes: string[];
  recommendedSteps: string[];
  affectedDatasets: AffectedDatasetImpact[];
  affectedPipelines: AffectedPipelineImpact[];
  affectedConsumers: AffectedConsumerImpact[];
}

export type ColumnTransformType =
  | 'Rename Column'
  | 'Type Conversion'
  | 'Standardization'
  | 'Aggregation'
  | 'Derived Column'
  | 'Filtering';

export interface ColumnLineageStep {
  datasetId: string;
  datasetName: string;
  layer: 'Bronze' | 'Silver' | 'Gold' | 'Consumer';
  columnName: string;
  dataType: string;
  transformType?: ColumnTransformType;
  transformationRules: string[];
}

export interface ColumnLineageMapping {
  id: string;
  sourceDatasetId: string;
  sourceDatasetName: string;
  sourceColumn: string;
  targetDatasetName: string;
  targetColumn: string;
  transformType: ColumnTransformType;
  transformationLogic: string[];
  steps: ColumnLineageStep[];
  downstreamConsumers: string[];
}

export type LineageChangeType =
  | 'New Dataset Added'
  | 'New Pipeline Dependency'
  | 'Source Connection Changed'
  | 'Transformation Updated'
  | 'Dataset Removed'
  | 'Schema Relationship Modified';

export interface LineageHistoryEvent {
  id: string;
  objectName: string;
  nodeId?: string;
  changeType: LineageChangeType;
  previousState: string;
  currentState: string;
  changedAt: string;
  changedBy: string;
  status: 'Verified' | 'Pending Review' | 'Flagged';
  diffSummary: string;
}

export type LineageHealthIssueStatus = 'Open' | 'Reviewed' | 'Incident Created';

export interface LineageHealthIssue {
  id: string;
  title: string;
  issueType:
    | 'Missing Upstream Source'
    | 'Disconnected Pipeline Target'
    | 'Outdated Upstream Dependency'
    | 'Unmapped Schema Change';
  affectedObject: string;
  nodeId: string;
  severity: 'Critical' | 'High' | 'Medium';
  description: string;
  detectedAt: string;
  status: LineageHealthIssueStatus;
  linkedIncidentId?: string;
}

export interface LineageHealthSummary {
  totalRelationships: number;
  healthyDependencies: number;
  brokenDependencies: number;
  orphanDatasets: number;
  untrackedDatasets: number;
  missingRelationships: number;
}
