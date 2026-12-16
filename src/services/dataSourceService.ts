import {
  INITIAL_CONNECTION_HISTORY,
  INITIAL_DATA_SOURCES,
  INITIAL_DATASETS,
  INITIAL_SOURCE_ACTIVITIES,
} from '@/src/mock-data/dataSources';
import type {
  ConnectionHistoryEntry,
  ConnectionTestResult,
  DataSource,
  DatasetRecord,
  NewDataSourceInput,
  SourceActivityItem,
} from '@/src/types';
import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { notificationService } from './notificationService';

let sourcesStore: DataSource[] = [...INITIAL_DATA_SOURCES];
let datasetsStore: DatasetRecord[] = [...INITIAL_DATASETS];
let historyStore: ConnectionHistoryEntry[] = [...INITIAL_CONNECTION_HISTORY];
let activityStore: SourceActivityItem[] = [...INITIAL_SOURCE_ACTIVITIES];

export const dataSourceService = {
  async getDataSources(): Promise<DataSource[]> {
    return simulateMockLatency([...sourcesStore], 80);
  },

  async addDataSource(input: NewDataSourceInput): Promise<{
    source: DataSource;
    dataset: DatasetRecord;
    history: ConnectionHistoryEntry;
    activity: SourceActivityItem;
  }> {
    const id = `src-${String(Date.now()).slice(-5)}`;
    const nowTime = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const today = new Date().toISOString().slice(0, 10);
    const isFile = input.type === 'CSV' || input.type === 'Excel';

    const newSource: DataSource = {
      id,
      name: input.name.trim(),
      type: input.type,
      host: input.host?.trim(),
      port: input.port,
      database: input.database?.trim(),
      schema: input.schema?.trim() || (isFile ? 'file_ingest' : 'public'),
      username: input.username?.trim(),
      baseUrl: input.baseUrl?.trim(),
      endpoint: input.endpoint?.trim(),
      httpMethod: input.httpMethod,
      authType: input.authType,
      headers: input.headers?.trim(),
      fileName: input.fileName,
      fileSizeBytes: input.fileSizeBytes,
      status: isFile ? 'Imported' : 'Connected',
      datasetCount: 1,
      createdAt: today,
      lastSyncedAt: 'Just now',
    };

    const slugName = newSource.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    const newDataset: DatasetRecord = {
      id: `ds-${String(Date.now()).slice(-5)}`,
      name: `${slugName || 'registered'}_records`,
      sourceId: id,
      sourceName: newSource.name,
      schema: newSource.schema || 'public',
      recordCount: isFile ? 12450 : 85200,
      lastUpdated: 'Just now',
      qualityStatus: 'Healthy',
      columns: [
        {
          name: 'record_id',
          dataType: 'VARCHAR(36)',
          nullable: false,
          description: 'Primary record identifier',
        },
        {
          name: 'entity_name',
          dataType: 'VARCHAR(120)',
          nullable: false,
          description: 'Normalized entity label',
        },
        {
          name: 'source_timestamp',
          dataType: 'TIMESTAMP',
          nullable: false,
          description: 'Ingested event timestamp',
        },
        {
          name: 'status',
          dataType: 'VARCHAR(24)',
          nullable: false,
          description: 'Operational record state',
        },
      ],
      sampleRows: [
        {
          record_id: 'REC-1001',
          entity_name: `${newSource.name} Sample A`,
          source_timestamp: nowTime,
          status: 'Active',
        },
        {
          record_id: 'REC-1002',
          entity_name: `${newSource.name} Sample B`,
          source_timestamp: nowTime,
          status: 'Active',
        },
      ],
    };

    const newHistory: ConnectionHistoryEntry = {
      id: `hist-${String(Date.now()).slice(-5)}`,
      sourceId: id,
      sourceName: newSource.name,
      attemptLabel: isFile ? 'Initial File Import Verification' : 'Initial Connection Registration',
      timestamp: nowTime,
      durationMs: isFile ? 94 : 62,
      status: 'Success',
    };

    const newActivity: SourceActivityItem = {
      id: `sact-${String(Date.now()).slice(-5)}`,
      sourceId: id,
      action: isFile ? 'Dataset imported' : 'Source registered',
      description: isFile
        ? `Imported ${newSource.fileName ?? 'uploaded file'} and registered ${newSource.name}.`
        : `Registered ${newSource.type} data source ${newSource.name}.`,
      timestamp: 'Just now',
      actor: 'Marcus Vance',
    };

    sourcesStore = [newSource, ...sourcesStore];
    datasetsStore = [newDataset, ...datasetsStore];
    historyStore = [newHistory, ...historyStore];
    activityStore = [newActivity, ...activityStore];

    auditService.logEvent({
      user: 'Admin User',
      action: isFile ? 'Dataset source imported' : `${newSource.type} source registered`,
      actionType: 'Create',
      module: 'Data Sources',
      resource: newSource.name,
      description: newActivity.description,
    });
    notificationService.pushNotification({
      title: `Data source registered: ${newSource.name}`,
      message: `${newSource.type} source is ready for Data Engineering pipelines.`,
      severity: 'info',
      category: 'Data Sources',
      targetPath: '/data-sources',
    });

    return simulateMockLatency(
      {
        source: newSource,
        dataset: newDataset,
        history: newHistory,
        activity: newActivity,
      },
      180
    );
  },

  async updateDataSource(
    id: string,
    patch: Partial<DataSource>
  ): Promise<{ source: DataSource; activity: SourceActivityItem }> {
    let updatedSource: DataSource | undefined;
    sourcesStore = sourcesStore.map((item) => {
      if (item.id === id) {
        updatedSource = {
          ...item,
          ...patch,
          lastSyncedAt: 'Just now',
        };
        return updatedSource;
      }
      return item;
    });

    if (!updatedSource) {
      throw new Error(`Data source ${id} not found`);
    }

    datasetsStore = datasetsStore.map((ds) =>
      ds.sourceId === id ? { ...ds, sourceName: updatedSource!.name } : ds
    );

    const activity: SourceActivityItem = {
      id: `sact-${String(Date.now()).slice(-5)}`,
      sourceId: id,
      action: 'Source configuration updated',
      description: `Updated connection configuration for ${updatedSource.name}.`,
      timestamp: 'Just now',
      actor: 'Marcus Vance',
    };
    activityStore = [activity, ...activityStore];
    auditService.logEvent({
      user: 'Admin User',
      action: 'Data source updated',
      actionType: 'Update',
      module: 'Data Sources',
      resource: updatedSource.name,
      description: activity.description,
    });

    return simulateMockLatency({ source: updatedSource, activity }, 120);
  },

  async deleteDataSource(id: string): Promise<{ deletedId: string }> {
    const target = sourcesStore.find((item) => item.id === id);
    sourcesStore = sourcesStore.filter((item) => item.id !== id);
    datasetsStore = datasetsStore.filter((ds) => ds.sourceId !== id);
    if (target) {
      auditService.logEvent({
        user: 'Admin User',
        action: 'Data source removed',
        actionType: 'Config',
        module: 'Data Sources',
        resource: target.name,
        description: `Deleted data source configuration ${target.name} (${target.type}).`,
      });
    }
    return simulateMockLatency({ deletedId: id }, 120);
  },

  async testConnection(input: {
    id?: string;
    name: string;
    type: DataSource['type'];
    host?: string;
    port?: number;
    database?: string;
    baseUrl?: string;
    endpoint?: string;
    fileName?: string;
  }): Promise<ConnectionTestResult> {
    const testedAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const targetString = `${input.host ?? ''} ${input.baseUrl ?? ''} ${input.endpoint ?? ''} ${input.name}`.toLowerCase();

    const shouldSimulateFailure =
      targetString.includes('invalid') ||
      targetString.includes('fail') ||
      targetString.includes('offline') ||
      targetString.includes('legacy-server');

    let result: ConnectionTestResult;

    if (input.type === 'CSV' || input.type === 'Excel') {
      if (!input.fileName) {
        result = {
          success: false,
          statusVariant: 'critical',
          message: 'No file selected. Please attach a valid CSV or Excel workbook before testing.',
          latencyMs: 18,
          testedAt,
        };
      } else {
        result = {
          success: true,
          statusVariant: 'healthy',
          message: `Simulated schema scan passed for ${input.fileName}. Header row and column types validated.`,
          latencyMs: 86,
          serverInfo: `Local File Parser (${input.type})`,
          testedAt,
        };
      }
    } else if (shouldSimulateFailure) {
      result = {
        success: false,
        statusVariant: 'critical',
        message:
          input.type === 'REST API'
            ? `Simulated handshake failed: upstream endpoint "${input.endpoint || input.baseUrl}" did not respond within timeout.`
            : `Simulated TCP probe failed: host "${input.host}:${input.port ?? 5432}" unreachable or refused connection.`,
        latencyMs: 1840,
        testedAt,
      };
    } else {
      result = {
        success: true,
        statusVariant: 'healthy',
        message:
          input.type === 'REST API'
            ? `Simulated HTTP probe succeeded for ${input.endpoint || input.baseUrl} (200 OK).`
            : `Simulated ${input.type} handshake succeeded on ${input.host}:${input.port} (database "${input.database}").`,
        latencyMs: input.type === 'REST API' ? 142 : 44,
        serverInfo:
          input.type === 'PostgreSQL'
            ? 'PostgreSQL 16.4 (Simulated)'
            : input.type === 'MySQL'
            ? 'MySQL 8.0.39 (Simulated)'
            : 'REST JSON Gateway (Simulated)',
        testedAt,
      };
    }

    if (input.id) {
      const historyEntry: ConnectionHistoryEntry = {
        id: `hist-${String(Date.now()).slice(-5)}`,
        sourceId: input.id,
        sourceName: input.name,
        attemptLabel: 'Manual Connection Test',
        timestamp: testedAt,
        durationMs: result.latencyMs,
        status: result.success ? 'Success' : 'Error',
        errorMessage: result.success ? undefined : result.message,
      };
      historyStore = [historyEntry, ...historyStore];

      const activityEntry: SourceActivityItem = {
        id: `sact-${String(Date.now()).slice(-5)}`,
        sourceId: input.id,
        action: 'Connection tested',
        description: result.message,
        timestamp: 'Just now',
        actor: 'Marcus Vance',
      };
      activityStore = [activityEntry, ...activityStore];
    }

    return simulateMockLatency(result, 650);
  },

  async getDatasets(): Promise<DatasetRecord[]> {
    return simulateMockLatency([...datasetsStore], 80);
  },

  async getConnectionHistory(): Promise<ConnectionHistoryEntry[]> {
    return simulateMockLatency([...historyStore], 80);
  },

  async getSourceActivities(sourceId?: string): Promise<SourceActivityItem[]> {
    const items = sourceId
      ? activityStore.filter((item) => item.sourceId === sourceId)
      : [...activityStore];
    return simulateMockLatency(items, 60);
  },
};
