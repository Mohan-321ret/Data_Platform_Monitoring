import { buildDashboardSnapshot } from '@/src/mock-data/dashboard';
import type { CustomDateRange, DashboardSnapshot, DateRangeKey } from '@/src/types';
import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { dataQualityService } from './dataQualityService';
import { exportService } from './exportService';
import { operationsStore } from './operationsStore';
import { resourceMonitoringService } from './resourceMonitoringService';

export const dashboardService = {
  async getDashboardSnapshot(
    dateRange: DateRangeKey,
    customRange?: CustomDateRange,
    refreshCycle = 0
  ): Promise<DashboardSnapshot> {
    const base = buildDashboardSnapshot(dateRange, customRange, refreshCycle);
    const [resSnap, qualityDatasets] = await Promise.all([
      resourceMonitoringService.getSnapshot(),
      dataQualityService.getDatasets(),
    ]);
    const ops = operationsStore.getState();
    const recentAudits = auditService.getEventsSync();

    const openIncidentsCount = ops.incidents.filter(
      (i) => i.status !== 'Resolved' && i.status !== 'Closed'
    ).length;

    const customerQuality =
      qualityDatasets.find((d) => d.datasetName === 'customer_silver')?.qualityScore ?? 96.2;
    const avgQuality =
      Math.round(
        (qualityDatasets.reduce((sum, d) => sum + d.qualityScore, 0) /
          Math.max(1, qualityDatasets.length)) *
          10
      ) / 10;

    const liveMemPct = resSnap.kpis.memoryPct;
    const liveCpuPct = resSnap.kpis.cpuPct;
    const infraHealth = Math.round(
      Math.max(60, Math.min(99.5, 100 - Math.max(0, liveMemPct - 62) * 0.45 - Math.max(0, liveCpuPct - 60) * 0.35)) * 10
    ) / 10;

    const overallTrust = Math.round(((avgQuality * 0.45) + (infraHealth * 0.3) + (96 * 0.25)) * 10) / 10;
    const isDegraded = liveMemPct >= 85 || customerQuality < 90;

    const mergedKpis = base.kpis.map((kpi) => {
      if (kpi.id === 'active-incidents') {
        return {
          ...kpi,
          value: String(openIncidentsCount).padStart(2, '0'),
          status: (openIncidentsCount >= 5 ? 'critical' : openIncidentsCount > 0 ? 'warning' : 'healthy') as typeof kpi.status,
        };
      }
      if (kpi.id === 'quality-score') {
        return {
          ...kpi,
          value: `${avgQuality.toFixed(1)}%`,
          status: (avgQuality >= 95 ? 'healthy' : avgQuality >= 90 ? 'warning' : 'critical') as typeof kpi.status,
        };
      }
      if (kpi.id === 'infra-health') {
        return {
          ...kpi,
          value: `${infraHealth.toFixed(1)}%`,
          status: (infraHealth >= 92 ? 'healthy' : infraHealth >= 84 ? 'warning' : 'critical') as typeof kpi.status,
          delta: liveMemPct >= 85 ? 'Memory pressure active' : 'Within nominal threshold',
        };
      }
      if (kpi.id === 'failed-pipelines') {
        const failed = isDegraded ? 9 : 8;
        return {
          ...kpi,
          value: String(failed).padStart(2, '0'),
        };
      }
      return kpi;
    });

    const mergedIncidents = ops.incidents.slice(0, 4).map((inc) => ({
      id: inc.id,
      title: inc.title,
      severity: (inc.severity === 'Low' ? 'Medium' : inc.severity) as 'Critical' | 'High' | 'Medium',
      affectedComponent: inc.relatedPipeline,
      status: (inc.status === 'Resolved' || inc.status === 'Closed'
        ? 'Resolved'
        : inc.status === 'Mitigating'
        ? 'Recovery Pending'
        : inc.status === 'Investigating'
        ? 'Investigating'
        : 'Open') as 'Open' | 'Investigating' | 'Recovery Pending' | 'Resolved',
      timestamp: inc.updatedAt.slice(11, 19) || 'Just now',
    }));

    const mergedActivities = recentAudits.slice(0, 5).map((aud) => ({
      id: aud.id,
      type: (aud.actionType === 'Approve'
        ? 'recovery_approved'
        : aud.actionType === 'Detect'
        ? 'resource_anomaly'
        : 'pipeline_completed') as DashboardSnapshot['activities'][number]['type'],
      description: `${aud.action} — ${aud.resource}`,
      timestamp: aud.timestamp.slice(11, 16) + ' UTC',
      moduleLabel: aud.module,
      modulePath:
        aud.module === 'Data Quality'
          ? '/data-quality'
          : aud.module === 'Resource Intelligence'
          ? '/resource-intelligence'
          : aud.module === 'Incident Management'
          ? '/incidents'
          : aud.module === 'Recovery & Self-Healing'
          ? '/recovery'
          : '/audit-logs',
    }));

    const mergedResourceMetrics = base.resourceIntelligence.metrics.map((m) => {
      if (m.id === 'cpu') {
        return {
          ...m,
          currentValue: `${liveCpuPct}%`,
          status: (liveCpuPct >= 85 ? 'critical' : liveCpuPct >= 70 ? 'warning' : 'healthy') as typeof m.status,
          statusLabel: liveCpuPct >= 85 ? 'Critical' : liveCpuPct >= 70 ? 'Warning' : 'Healthy',
        };
      }
      if (m.id === 'memory') {
        return {
          ...m,
          currentValue: `${liveMemPct}%`,
          status: (liveMemPct >= 85 ? 'critical' : liveMemPct >= 70 ? 'warning' : 'healthy') as typeof m.status,
          statusLabel: liveMemPct >= 85 ? 'Critical' : liveMemPct >= 70 ? 'Warning' : 'Healthy',
        };
      }
      return m;
    });

    const mergedExecutions = base.pipelineExecutions.map((run) => {
      if (run.pipelineName === 'Customer Silver Transformation') {
        if (isDegraded) {
          return {
            ...run,
            status: 'Failed' as const,
            durationFormatted: '12m 00s',
            notes: 'High memory utilization (88%) delayed Silver transformation before failure.',
          };
        }
        return {
          ...run,
          status: 'Successful' as const,
          durationFormatted: '5m 00s',
          notes: 'Running within SLA (Memory 64%, Quality 96%).',
        };
      }
      return run;
    });

    return simulateMockLatency(
      {
        ...base,
        trustScore: {
          ...base.trustScore,
          overallScore: overallTrust,
          statusLabel:
            overallTrust >= 93 ? 'High Trust Posture' : overallTrust >= 86 ? 'Attention Required' : 'Degraded Trust',
          statusVariant: overallTrust >= 93 ? 'healthy' : overallTrust >= 86 ? 'warning' : 'critical',
          breakdown: base.trustScore.breakdown.map((b) =>
            b.id === 'quality'
              ? { ...b, score: avgQuality, status: avgQuality >= 95 ? 'healthy' : 'warning' }
              : b.id === 'infrastructure'
              ? { ...b, score: infraHealth, status: infraHealth >= 92 ? 'healthy' : 'warning' }
              : b
          ),
        },
        kpis: mergedKpis,
        pipelineExecutions: mergedExecutions,
        dataQuality: {
          ...base.dataQuality,
          overallScore: avgQuality,
        },
        resourceIntelligence: {
          ...base.resourceIntelligence,
          metrics: mergedResourceMetrics,
        },
        incidents: mergedIncidents,
        activities: mergedActivities,
      },
      100
    );
  },

  exportDashboardCsv(snapshot: DashboardSnapshot, rangeLabel: string): void {
    const rows: string[][] = [
      ['DATA TRUST — Enterprise Command Center Export'],
      ['Date Range', rangeLabel],
      ['Generated At', snapshot.lastUpdated],
      [],
      ['OVERALL DATA TRUST SCORE'],
      ['Metric', 'Score', 'Previous Score', 'Status'],
      [
        'Overall Data Trust Score',
        `${snapshot.trustScore.overallScore}/100`,
        `${snapshot.trustScore.previousScore}/100`,
        snapshot.trustScore.statusLabel,
      ],
      ...snapshot.trustScore.breakdown.map((item) => [
        item.label,
        `${item.score}%`,
        `${item.previousScore}%`,
        item.status,
      ]),
      [],
      ['KEY PLATFORM METRICS'],
      ['KPI', 'Value', 'Comparison', 'Context'],
      ...snapshot.kpis.map((kpi) => [kpi.label, kpi.value, kpi.delta, kpi.subtitle]),
      [],
      ['RECENT PIPELINE EXECUTIONS'],
      ['ID', 'Pipeline Name', 'Source', 'Status', 'Start Time', 'Duration', 'Records Processed'],
      ...snapshot.pipelineExecutions.map((run) => [
        run.id,
        run.pipelineName,
        run.source,
        run.status,
        run.startTime,
        run.durationFormatted,
        String(run.recordsProcessed),
      ]),
      [],
      ['ACTIVE INCIDENTS'],
      ['Incident ID', 'Title', 'Severity', 'Component', 'Status', 'Detected'],
      ...snapshot.incidents.map((inc) => [
        inc.id,
        inc.title,
        inc.severity,
        inc.affectedComponent,
        inc.status,
        inc.timestamp,
      ]),
    ];

    exportService.downloadStructuredCsv(
      `datatrust-command-center-${snapshot.dateRange}-${new Date().toISOString().slice(0, 10)}.csv`,
      rows
    );
  },
};
