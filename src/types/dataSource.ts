import type { StatusVariant } from './common';

export type DataSourceType = 'PostgreSQL' | 'MySQL' | 'REST API' | 'CSV' | 'Excel';

export type ConnectionStatus = 'Connected' | 'Imported' | 'Disconnected' | 'Error' | 'Paused';

export type RestAuthType = 'None' | 'API Key' | 'Bearer Token' | 'Basic Auth';

export interface DataSource {
  id: string;
  name: string;
  type: DataSourceType;
  host?: string;
  port?: number;
  database?: string;
  schema?: string;
  username?: string;
  baseUrl?: string;
  endpoint?: string;
  httpMethod?: 'GET' | 'POST';
  authType?: RestAuthType;
  headers?: string;
  fileName?: string;
  fileSizeBytes?: number;
  status: ConnectionStatus;
  datasetCount: number;
  createdAt: string;
  lastSyncedAt: string;
  lastError?: string;
}

export interface DatasetColumn {
  name: string;
  dataType: string;
  nullable: boolean;
  description: string;
}

export interface DatasetRecord {
  id: string;
  name: string;
  sourceId: string;
  sourceName: string;
  schema: string;
  recordCount: number;
  lastUpdated: string;
  qualityStatus: 'Healthy' | 'Warning' | 'Critical';
  columns: DatasetColumn[];
  sampleRows: Record<string, string | number>[];
}

export interface ConnectionHistoryEntry {
  id: string;
  sourceId: string;
  sourceName: string;
  attemptLabel: string;
  timestamp: string;
  durationMs: number;
  status: 'Success' | 'Warning' | 'Error';
  errorMessage?: string;
}

export interface SourceActivityItem {
  id: string;
  sourceId: string;
  action: string;
  description: string;
  timestamp: string;
  actor: string;
}

export interface ConnectionTestResult {
  success: boolean;
  statusVariant: StatusVariant;
  message: string;
  latencyMs: number;
  serverInfo?: string;
  testedAt: string;
}

export interface NewDataSourceInput {
  name: string;
  type: DataSourceType;
  host?: string;
  port?: number;
  database?: string;
  schema?: string;
  username?: string;
  baseUrl?: string;
  endpoint?: string;
  httpMethod?: 'GET' | 'POST';
  authType?: RestAuthType;
  headers?: string;
  fileName?: string;
  fileSizeBytes?: number;
}
