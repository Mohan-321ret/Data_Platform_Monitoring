import {
  INITIAL_EXECUTION_HISTORY,
  INITIAL_MEDALLION_DATASETS,
  INITIAL_PIPELINES,
} from '@/src/mock-data/dataEngineering';
import type {
  DataPipeline,
  MedallionDataset,
  PipelineExecutionRecordDE,
} from '@/src/types';
import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { dataQualityService } from './dataQualityService';
import { notificationService } from './notificationService';

let datasetsStore: MedallionDataset[] = [...INITIAL_MEDALLION_DATASETS];
let pipelinesStore: DataPipeline[] = [...INITIAL_PIPELINES];
let historyStore: PipelineExecutionRecordDE[] = [...INITIAL_EXECUTION_HISTORY];

export const dataEngineeringService = {
  async getDatasets(): Promise<MedallionDataset[]> {
    return simulateMockLatency([...datasetsStore], 80);
  },

  async getPipelines(): Promise<DataPipeline[]> {
    return simulateMockLatency([...pipelinesStore], 80);
  },

  async createPipeline(
    input: Omit<DataPipeline, 'id' | 'lastExecution' | 'successRate'>
  ): Promise<DataPipeline> {
    const created: DataPipeline = {
      ...input,
      id: `pipe-${String(Date.now()).slice(-4)}`,
      lastExecution: 'Never',
      successRate: 100,
    };
    pipelinesStore = [created, ...pipelinesStore];
    auditService.logEvent({
      user: 'Alex Morgan',
      action: 'Pipeline created',
      actionType: 'Create',
      module: 'Data Engineering',
      resource: created.name,
      description: `Created ${created.targetLayer} pipeline from ${created.sourceSystem} to ${created.targetDataset}.`,
    });
    return simulateMockLatency(created, 120);
  },

  async updatePipeline(id: string, patch: Partial<DataPipeline>): Promise<DataPipeline> {
    let updated: DataPipeline | undefined;
    pipelinesStore = pipelinesStore.map((item) => {
      if (item.id === id) {
        updated = { ...item, ...patch };
        return updated;
      }
      return item;
    });
    if (!updated) {
      throw new Error(`Pipeline ${id} not found`);
    }
    auditService.logEvent({
      user: 'Alex Morgan',
      action: 'Pipeline configuration updated',
      actionType: 'Update',
      module: 'Data Engineering',
      resource: updated.name,
      description: `Updated pipeline settings for ${updated.name} (${updated.targetLayer}).`,
    });
    return simulateMockLatency(updated, 120);
  },

  async duplicatePipeline(id: string): Promise<DataPipeline> {
    const source = pipelinesStore.find((p) => p.id === id);
    if (!source) {
      throw new Error(`Pipeline ${id} not found`);
    }
    const copy: DataPipeline = {
      ...source,
      id: `pipe-${String(Date.now()).slice(-4)}`,
      name: `${source.name} (Copy)`,
      lastExecution: 'Never',
      status: 'Paused',
    };
    pipelinesStore = [copy, ...pipelinesStore];
    auditService.logEvent({
      user: 'Alex Morgan',
      action: 'Pipeline duplicated',
      actionType: 'Create',
      module: 'Data Engineering',
      resource: copy.name,
      description: `Cloned pipeline template from ${source.name}.`,
    });
    return simulateMockLatency(copy, 100);
  },

  async deletePipeline(id: string): Promise<{ deletedId: string }> {
    const target = pipelinesStore.find((p) => p.id === id);
    pipelinesStore = pipelinesStore.filter((p) => p.id !== id);
    if (target) {
      auditService.logEvent({
        user: 'Alex Morgan',
        action: 'Pipeline deleted',
        actionType: 'Config',
        module: 'Data Engineering',
        resource: target.name,
        description: `Removed pipeline ${target.name}.`,
      });
    }
    return simulateMockLatency({ deletedId: id }, 100);
  },

  async getExecutionHistory(): Promise<PipelineExecutionRecordDE[]> {
    return simulateMockLatency([...historyStore], 80);
  },

  async recordSimulatedExecution(
    execution: PipelineExecutionRecordDE
  ): Promise<PipelineExecutionRecordDE> {
    historyStore = [execution, ...historyStore];
    let targetDataset = 'customer_silver';
    pipelinesStore = pipelinesStore.map((p) => {
      if (p.id === execution.pipelineId) {
        targetDataset = p.targetDataset;
        return {
          ...p,
          lastExecution: 'Just now',
          status: execution.status === 'Failed' ? 'Failed' : 'Active',
        };
      }
      return p;
    });

    // Cross-module integration: Data Engineering -> Data Quality
    dataQualityService.recordPipelineQualityImpact(
      execution.pipelineName,
      targetDataset,
      execution.status === 'Failed' ? 'Failed' : 'Successful'
    );

    auditService.logEvent({
      user: 'Alex Morgan',
      action: `Pipeline execution ${execution.status === 'Failed' ? 'failed' : 'completed'}`,
      actionType: 'Execute',
      module: 'Data Engineering',
      resource: execution.pipelineName,
      description: `Simulated run ${execution.id} processed ${execution.recordsProcessed.toLocaleString()} records (${execution.duration}).`,
      status: execution.status === 'Failed' ? 'Failed' : 'Success',
    });

    if (execution.status === 'Failed') {
      notificationService.pushNotification({
        title: `Pipeline execution failed: ${execution.pipelineName}`,
        message: `Run ${execution.id} failed; downstream Data Quality checks updated.`,
        severity: 'critical',
        category: 'Pipeline Observability',
        targetPath: '/data-engineering',
      });
    }

    return simulateMockLatency(execution, 60);
  },

  setDemoPipelineState(mode: 'Normal' | 'Degraded' | 'Recovered'): void {
    pipelinesStore = pipelinesStore.map((p) => {
      if (!p.name.toLowerCase().includes('silver')) return p;
      if (mode === 'Normal') {
        return { ...p, status: 'Active', lastExecution: 'Nominal (5m 00s)' };
      }
      if (mode === 'Degraded') {
        return { ...p, status: 'Failed', lastExecution: '12m 00s (OOM / Delayed)' };
      }
      return { ...p, status: 'Active', lastExecution: '5m 00s (Verified)' };
    });
  },

  resetDemoState(): void {
    datasetsStore = [...INITIAL_MEDALLION_DATASETS];
    pipelinesStore = [...INITIAL_PIPELINES];
    historyStore = [...INITIAL_EXECUTION_HISTORY];
  },
};
