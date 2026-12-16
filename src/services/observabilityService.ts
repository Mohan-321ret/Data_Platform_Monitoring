import { simulateMockLatency } from './apiClient';
import {
  INITIAL_MONITORED_PIPELINES,
  INITIAL_PIPELINE_ALERTS,
  INITIAL_PIPELINE_LOGS,
  OVERVIEW_METRICS_BY_RANGE,
  PIPELINE_COMPARISON_DATA,
  PIPELINE_DURATION_7D,
  PIPELINE_SUCCESS_FAIL_TREND,
  PIPELINE_THROUGHPUT_BY_ID,
} from '@/src/mock-data/observability';
import type {
  MonitoredPipeline,
  ObservabilityDateRange,
  ObservabilityOverviewMetrics,
  PipelineAlertItem,
  PipelineAlertStatus,
  PipelineComparisonItem,
  PipelineDurationPoint,
  PipelineLogEntry,
  PipelineSuccessFailPoint,
  PipelineThroughputPoint,
} from '@/src/types';

/**
 * Frontend service abstraction prepared for future Airflow / OpenTelemetry API integration.
 */
class ObservabilityService {
  private pipelines: MonitoredPipeline[] = INITIAL_MONITORED_PIPELINES.map((p) => ({
    ...p,
    tasks: p.tasks.map((t) => ({ ...t })),
    history: p.history.map((h) => ({ ...h })),
  }));
  private logs: PipelineLogEntry[] = INITIAL_PIPELINE_LOGS.map((l) => ({ ...l }));
  private alerts: PipelineAlertItem[] = INITIAL_PIPELINE_ALERTS.map((a) => ({ ...a }));

  async getOverview(range: ObservabilityDateRange): Promise<ObservabilityOverviewMetrics> {
    const base = OVERVIEW_METRICS_BY_RANGE[range];
    const activeAlertsCount = this.alerts.filter(
      (a) => a.status === 'Active' || a.status === 'Incident Created'
    ).length;

    return simulateMockLatency(
      {
        ...base,
        activeAlertsCount,
      },
      100
    );
  }

  async getPipelines(): Promise<MonitoredPipeline[]> {
    return simulateMockLatency([...this.pipelines], 100);
  }

  async getPerformanceAnalytics(pipelineId: string): Promise<{
    duration7d: PipelineDurationPoint[];
    successFailTrend: PipelineSuccessFailPoint[];
    throughput: PipelineThroughputPoint[];
    comparison: PipelineComparisonItem[];
  }> {
    const throughput =
      PIPELINE_THROUGHPUT_BY_ID[pipelineId] ?? PIPELINE_THROUGHPUT_BY_ID['PL-103'];
    return simulateMockLatency(
      {
        duration7d: PIPELINE_DURATION_7D,
        successFailTrend: PIPELINE_SUCCESS_FAIL_TREND,
        throughput,
        comparison: PIPELINE_COMPARISON_DATA,
      },
      90
    );
  }

  async getLogs(pipelineId?: string): Promise<PipelineLogEntry[]> {
    const list = pipelineId
      ? this.logs.filter((l) => l.pipelineId === pipelineId)
      : [...this.logs];
    return simulateMockLatency(list, 80);
  }

  async getAlerts(): Promise<PipelineAlertItem[]> {
    return simulateMockLatency([...this.alerts], 80);
  }

  async updateAlertStatus(
    id: string,
    status: PipelineAlertStatus
  ): Promise<PipelineAlertItem> {
    let updated: PipelineAlertItem | null = null;
    this.alerts = this.alerts.map((a) => {
      if (a.id === id) {
        updated = {
          ...a,
          status,
          linkedIncidentId:
            status === 'Incident Created'
              ? a.linkedIncidentId ?? `INC-${4500 + this.alerts.length}`
              : a.linkedIncidentId,
        };
        return updated;
      }
      return a;
    });
    if (!updated) throw new Error(`Pipeline alert ${id} not found`);
    return simulateMockLatency(updated, 80);
  }
}

export const observabilityService = new ObservabilityService();
