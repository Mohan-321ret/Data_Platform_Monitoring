export type MedallionLayer = 'Bronze' | 'Silver' | 'Gold';

export type EngineeringDatasetStatus = 'Active' | 'Validating' | 'Warning' | 'Failed';

export interface EngineeringColumnSchema {
  name: string;
  dataType: string;
  nullable: boolean;
  description: string;
}

export interface DatasetProcessingHistoryItem {
  id: string;
  timestamp: string;
  pipelineName: string;
  recordsAffected: number;
  duration: string;
  status: 'Success' | 'Failed';
}

export interface MedallionDataset {
  id: string;
  name: string;
  description: string;
  layer: MedallionLayer;
  sourceSystem: string;
  records: number;
  columnCount: number;
  storageSize: string;
  qualityScore: number;
  createdAt: string;
  lastUpdated: string;
  status: EngineeringDatasetStatus;
  // Layer-specific telemetry
  ingestionTimestamp?: string;
  schemaSummary?: string;
  nullsHandled?: number;
  duplicatesRemoved?: number;
  standardizedFields?: number;
  validationStatus?: string;
  businessMetricsSummary?: string;
  columns: EngineeringColumnSchema[];
  sampleRows: Record<string, string | number | boolean>[];
  processingHistory: DatasetProcessingHistoryItem[];
}

export type PipelineStatus = 'Active' | 'Running' | 'Failed' | 'Paused';

export interface DataPipeline {
  id: string;
  name: string;
  description: string;
  sourceSystem: string;
  sourceDataset: string;
  targetLayer: MedallionLayer;
  targetDataset: string;
  lastExecution: string;
  schedule: string;
  successRate: number;
  status: PipelineStatus;
  retryCount: number;
  timeoutSeconds: number;
  transformationSteps: string[];
  validationRules: string[];
}

export type PipelineNodeKind =
  | 'source'
  | 'ingestion'
  | 'bronze'
  | 'transformation'
  | 'silver'
  | 'validation'
  | 'gold'
  | 'destination';

export type PipelineNodeConfig = {
  label: string;
  nodeKind: PipelineNodeKind;
  subtitle?: string;
  // Source fields
  sourceName?: string;
  sourceType?: string;
  dataset?: string;
  connectionRef?: string;
  // Transformation fields
  transformationType?: string;
  inputColumns?: string;
  outputColumns?: string;
  configOptions?: string;
  // Storage fields
  layerName?: MedallionLayer;
  datasetName?: string;
  writeMode?: 'Append' | 'Overwrite' | 'Merge / Upsert';
  // Validation / Destination fields
  ruleSuite?: string;
  destinationTarget?: string;
};

export interface TransformationTemplate {
  id: string;
  name: string;
  description: string;
  category: 'Cleaning' | 'Schema' | 'Standardization' | 'Enrichment' | 'Aggregation';
  iconKey:
    | 'filter-x'
    | 'copy-minus'
    | 'type'
    | 'arrow-left-right'
    | 'sparkles'
    | 'funnel'
    | 'git-merge'
    | 'sigma'
    | 'plus-square'
    | 'sliders';
  defaultConfig: string;
  inputExample: string;
  outputExample: string;
}

export type StageExecutionStatus = 'Pending' | 'Running' | 'Completed' | 'Failed';

export interface ExecutionStageItem {
  id: string;
  name: string;
  status: StageExecutionStatus;
  startTime: string;
  duration: string;
  recordsProcessed: number;
}

export interface PipelineExecutionLogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  stage: string;
  message: string;
}

export interface PipelineExecutionRecordDE {
  id: string;
  pipelineId: string;
  pipelineName: string;
  startTime: string;
  dateBucket: 'today' | '7d' | '30d';
  duration: string;
  recordsProcessed: number;
  recordsRead: number;
  recordsWritten: number;
  recordsRejected: number;
  errorCount: number;
  status: 'Success' | 'Failed' | 'Running';
  triggerType: 'Scheduled' | 'Manual' | 'Self-Healing' | 'Simulator';
  errorDetails?: string;
  stages: ExecutionStageItem[];
  logs: PipelineExecutionLogEntry[];
}

export interface EngineeringTrendPoint {
  day: string;
  successful: number;
  failed: number;
}
