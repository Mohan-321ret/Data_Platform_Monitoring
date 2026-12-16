import type {
  GeneratedReportPreview,
  ReportCategoryId,
  ReportGenerationParams,
  ReportTemplate,
  ScheduledReport,
} from '@/src/types';
import { aiIntelligenceService } from './aiIntelligenceService';
import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { dataEngineeringService } from './dataEngineeringService';
import { dataQualityService } from './dataQualityService';
import { dataSourceService } from './dataSourceService';
import { exportService } from './exportService';
import { operationsStore } from './operationsStore';
import { resourceMonitoringService } from './resourceMonitoringService';
import { resourceOptimizationService } from './resourceOptimizationService';

const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'enterprise_trust',
    name: 'Enterprise Data Trust Report',
    category: 'Executive Trust',
    description: 'Holistic executive scorecard combining pipeline reliability, data quality, and trust index.',
    lastGeneratedDate: '2026-12-16 09:00 UTC',
  },
  {
    id: 'data_quality',
    name: 'Data Quality Report',
    category: 'Data Governance',
    description: 'Dataset completeness, uniqueness, validity scores, failed rules, and schema drift summary.',
    lastGeneratedDate: '2026-12-16 08:30 UTC',
  },
  {
    id: 'pipeline_performance',
    name: 'Pipeline Performance Report',
    category: 'Data Engineering',
    description: 'Medallion Bronze/Silver/Gold execution throughput, duration SLAs, and failure rate breakdown.',
    lastGeneratedDate: '2026-12-16 08:15 UTC',
  },
  {
    id: 'resource_utilization',
    name: 'Infrastructure Resource Utilization Report',
    category: 'Infrastructure',
    description: 'Cluster CPU, memory, disk, network, and database connection usage vs configured guardrails.',
    lastGeneratedDate: '2026-12-16 08:00 UTC',
  },
  {
    id: 'ml_prediction',
    name: 'ML Prediction and Anomaly Report',
    category: 'AI Intelligence',
    description: 'Active failure predictions, model precision/drift PSI, and detected operational anomalies.',
    lastGeneratedDate: '2026-12-16 07:45 UTC',
  },
  {
    id: 'incident_recovery',
    name: 'Incident and Recovery Report',
    category: 'Operations & Healing',
    description: 'Open/resolved incidents, RCA confidence findings, human approvals, and recovery verification parity.',
    lastGeneratedDate: '2026-12-16 07:30 UTC',
  },
  {
    id: 'lineage_impact',
    name: 'Data Lineage and Impact Report',
    category: 'Lineage & Blast Radius',
    description: 'Cross-layer dependencies from source connectors to Gold marts and downstream BI consumers.',
    lastGeneratedDate: '2026-12-15 18:00 UTC',
  },
  {
    id: 'resource_optimization',
    name: 'Resource Optimization Report',
    category: 'FinOps & Efficiency',
    description: 'Approved and executed capacity savings, memory reductions, and query tuning outcomes.',
    lastGeneratedDate: '2026-12-15 17:30 UTC',
  },
];

const INITIAL_SCHEDULED_REPORTS: ScheduledReport[] = [
  {
    id: 'SCH-01',
    name: 'Daily Executive Data Trust Brief',
    categoryId: 'enterprise_trust',
    frequency: 'Daily',
    recipients: ['emma.johnson@aetheris-enterprise.io', 'admin.user@aetheris-enterprise.io'],
    enabled: true,
    format: 'CSV',
    lastRunAt: '2026-12-16 06:00 UTC',
    nextRunAt: '2026-12-17 06:00 UTC',
    historyRuns: [
      { id: 'RUN-881', runAt: '2026-12-16 06:00 UTC', status: 'Simulated', format: 'CSV', recipientsCount: 2 },
      { id: 'RUN-870', runAt: '2026-12-15 06:00 UTC', status: 'Simulated', format: 'CSV', recipientsCount: 2 },
    ],
  },
  {
    id: 'SCH-02',
    name: 'Weekly Incident & Recovery Compliance Digest',
    categoryId: 'incident_recovery',
    frequency: 'Weekly',
    recipients: ['sarah.wilson@aetheris-enterprise.io', 'alex.morgan@aetheris-enterprise.io'],
    enabled: true,
    format: 'CSV',
    lastRunAt: '2026-12-14 07:00 UTC',
    nextRunAt: '2026-12-21 07:00 UTC',
    historyRuns: [
      { id: 'RUN-862', runAt: '2026-12-14 07:00 UTC', status: 'Simulated', format: 'CSV', recipientsCount: 2 },
    ],
  },
  {
    id: 'SCH-03',
    name: 'Monthly Resource Optimization & Capacity Review',
    categoryId: 'resource_optimization',
    frequency: 'Monthly',
    recipients: ['admin.user@aetheris-enterprise.io'],
    enabled: false,
    format: 'PDF',
    lastRunAt: '2026-12-01 08:00 UTC',
    nextRunAt: '2027-01-01 08:00 UTC',
    historyRuns: [
      { id: 'RUN-810', runAt: '2026-12-01 08:00 UTC', status: 'Simulated', format: 'PDF', recipientsCount: 1 },
    ],
  },
];

class ReportService {
  private templates: ReportTemplate[] = REPORT_TEMPLATES.map((t) => ({ ...t }));
  private schedules: ScheduledReport[] = INITIAL_SCHEDULED_REPORTS.map((s) => ({
    ...s,
    recipients: [...s.recipients],
    historyRuns: [...s.historyRuns],
  }));

  async getReportsCatalog(): Promise<{
    templates: ReportTemplate[];
    schedules: ScheduledReport[];
  }> {
    return simulateMockLatency(
      {
        templates: this.templates.map((t) => ({ ...t })),
        schedules: this.schedules.map((s) => ({
          ...s,
          recipients: [...s.recipients],
          historyRuns: [...s.historyRuns],
        })),
      },
      60
    );
  }

  async generateReport(
    params: ReportGenerationParams
  ): Promise<GeneratedReportPreview> {
    const [
      sources,
      pipelines,
      qualityDatasets,
      resourceSnap,
      aiSnap,
      optSnap,
    ] = await Promise.all([
      dataSourceService.getDataSources(),
      dataEngineeringService.getPipelines(),
      dataQualityService.getDatasets(),
      resourceMonitoringService.getSnapshot(),
      aiIntelligenceService.getSnapshot(),
      resourceOptimizationService.getSnapshot(),
    ]);

    const opsState = operationsStore.getState();
    const auditEvents = auditService.getEventsSync();
    const tpl =
      this.templates.find((t) => t.id === params.categoryId) ?? this.templates[0];
    const nowLabel = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

    this.templates = this.templates.map((t) =>
      t.id === params.categoryId ? { ...t, lastGeneratedDate: nowLabel } : t
    );

    const avgQuality =
      qualityDatasets.reduce((sum, d) => sum + d.qualityScore, 0) /
      Math.max(1, qualityDatasets.length);

    let kpis: GeneratedReportPreview['kpis'] = [];
    let summaryPoints: string[] = [];
    let chartTitle = '';
    let chartData: GeneratedReportPreview['chartData'] = [];
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];

    switch (params.categoryId) {
      case 'data_quality':
        kpis = [
          { label: 'Avg Quality Score', value: `${avgQuality.toFixed(1)}%`, note: 'Across monitored assets' },
          { label: 'Datasets Audited', value: String(qualityDatasets.length), note: params.dataset },
          {
            label: 'Healthy Datasets',
            value: String(
              qualityDatasets.filter((d) => d.tier === 'Excellent' || d.tier === 'Good').length
            ),
            note: 'Passing SLA',
          },
          {
            label: 'Attention Required',
            value: String(
              qualityDatasets.filter((d) => d.tier === 'Warning' || d.tier === 'Critical').length
            ),
            note: 'Warnings / Critical',
          },
        ];
        summaryPoints = [
          `Evaluated ${qualityDatasets.length} shared datasets over ${params.dateRange} in ${params.environment}.`,
          `Average quality score stands at ${avgQuality.toFixed(1)}% based on live Data Quality store.`,
        ];
        chartTitle = 'Dataset Quality Scores (%)';
        chartData = qualityDatasets.slice(0, 7).map((d) => ({
          label: d.datasetName.slice(0, 14),
          primary: d.qualityScore,
          secondary: d.completeness,
        }));
        tableHeaders = ['Dataset', 'Layer', 'Quality Score', 'Completeness', 'Tier', 'Last Checked'];
        tableRows = qualityDatasets.map((d) => [
          d.datasetName,
          d.layer,
          `${d.qualityScore}%`,
          `${d.completeness}%`,
          d.tier,
          d.lastChecked,
        ]);
        break;

      case 'pipeline_performance':
        kpis = [
          { label: 'Configured Pipelines', value: String(pipelines.length), note: params.pipeline },
          { label: 'Active Pipelines', value: String(pipelines.filter((p) => p.status === 'Active').length), note: 'Running cleanly' },
          { label: 'Failed / Degraded', value: String(pipelines.filter((p) => p.status === 'Failed').length), note: 'Requires triage' },
          { label: 'Avg Success Rate', value: `${(pipelines.reduce((a, p) => a + p.successRate, 0) / Math.max(1, pipelines.length)).toFixed(1)}%`, note: params.dateRange },
        ];
        summaryPoints = [
          `Live summary pulled from ${pipelines.length} Data Engineering pipelines.`,
          `Connected sources available: ${sources.length} registered connectors.`,
        ];
        chartTitle = 'Pipeline Success Rate (%)';
        chartData = pipelines.slice(0, 6).map((p) => ({
          label: p.name.slice(0, 14),
          primary: p.successRate,
        }));
        tableHeaders = ['Pipeline', 'Source', 'Layer', 'Schedule', 'Success Rate', 'Status'];
        tableRows = pipelines.map((p) => [
          p.name,
          p.sourceSystem,
          p.targetLayer,
          p.schedule,
          `${p.successRate}%`,
          p.status,
        ]);
        break;

      case 'resource_utilization':
        kpis = [
          { label: 'CPU Utilization', value: `${resourceSnap.kpis.cpuPct}%`, note: `Warn ${resourceSnap.thresholds.warningPct}%` },
          { label: 'Memory Utilization', value: `${resourceSnap.kpis.memoryPct}%`, note: `${resourceSnap.memory.usedGb} / ${resourceSnap.memory.totalGb} GB` },
          { label: 'Disk Capacity', value: `${resourceSnap.kpis.diskPct}%`, note: `${resourceSnap.disk.usedGb} GB used` },
          { label: 'Active DB Conns', value: String(resourceSnap.kpis.dbConnections), note: `of ${resourceSnap.database.maxConnections}` },
        ];
        summaryPoints = [
          `Telemetry reflects live Resource Intelligence state including simulated spikes and optimizations.`,
          `Current active resource alerts: ${resourceSnap.alerts.length}.`,
        ];
        chartTitle = 'Service CPU & Memory Utilization';
        chartData = resourceSnap.services.map((s) => ({
          label: s.service.slice(0, 14),
          primary: s.cpuPct,
          secondary: Math.round(s.memoryGb * 10),
        }));
        tableHeaders = ['Service', 'CPU %', 'Memory (GB)', 'Storage (GB)', 'Status'];
        tableRows = resourceSnap.services.map((s) => [
          s.service,
          `${s.cpuPct}%`,
          `${s.memoryGb} GB`,
          `${s.storageGb} GB`,
          s.status,
        ]);
        break;

      case 'ml_prediction':
        kpis = [
          { label: 'Active ML Models', value: String(aiSnap.kpis.activeModels), note: 'Live registry' },
          { label: 'Precision Avg', value: `${aiSnap.kpis.predictionPrecisionPct}%`, note: 'Cross-model mean' },
          { label: 'Predicted Risks', value: String(aiSnap.predictions.length), note: 'Monitored forecasts' },
          { label: 'Detected Anomalies', value: String(aiSnap.anomalies.length), note: 'Synced with Infra' },
        ];
        summaryPoints = [
          `Reflects live Predictive Forecasts and Resource-correlated anomalies from AI Intelligence.`,
          `Models in Drift Watchlist: ${aiSnap.kpis.driftWatchlistCount}.`,
        ];
        chartTitle = 'Prediction Confidence (%)';
        chartData = aiSnap.predictions.slice(0, 6).map((p) => ({
          label: p.affectedAsset.slice(0, 14),
          primary: p.confidencePct,
        }));
        tableHeaders = ['Prediction ID', 'Affected Asset', 'Risk Tier', 'Confidence', 'Status'];
        tableRows = aiSnap.predictions.map((p) => [
          p.id,
          p.affectedAsset,
          p.riskVariant.toUpperCase(),
          `${p.confidencePct}%`,
          p.status,
        ]);
        break;

      case 'incident_recovery':
        kpis = [
          { label: 'Total Incidents', value: String(opsState.incidentKpis.totalIncidents), note: `${opsState.incidentKpis.openIncidents} open` },
          { label: 'Resolved Incidents', value: String(opsState.incidentKpis.resolved), note: 'Verified clean' },
          { label: 'Recovery Actions', value: String(opsState.recoveryKpis.totalRecoveryActions), note: `${opsState.recoveryKpis.pendingApproval} pending` },
          { label: 'Recovery Success Rate', value: `${opsState.recoveryKpis.successRatePct}%`, note: `Avg ${opsState.recoveryKpis.avgRecoveryMinutes}m` },
        ];
        summaryPoints = [
          `Includes live Root Cause Analysis findings, incident lifecycle transitions, and simulated recovery logs.`,
          `Total audit log entries captured across workspace: ${auditEvents.length}.`,
        ];
        chartTitle = '7-Day Recovery Outcomes';
        chartData = opsState.recoveryTrend7d.map((t) => ({
          label: t.day,
          primary: t.successful,
          secondary: t.failed,
        }));
        tableHeaders = ['Incident ID', 'Title', 'Severity', 'Status', 'Owner', 'Confidence'];
        tableRows = opsState.incidents.map((i) => [
          i.id,
          i.title,
          i.severity,
          i.status,
          i.assignedTo,
          `${i.confidencePct ?? 85}%`,
        ]);
        break;

      case 'resource_optimization':
        kpis = [
          { label: 'Opportunities', value: String(optSnap.kpis.opportunities), note: 'Active recommendations' },
          { label: 'Est. Savings', value: `${optSnap.kpis.estimatedSavingsPct}%`, note: 'Estimated mock target' },
          { label: 'Pending Approval', value: String(optSnap.kpis.pendingApprovals), note: 'Governance gated' },
          { label: 'Executed Optimizations', value: String(optSnap.kpis.completedOptimizations), note: 'Applied to Infra' },
        ];
        summaryPoints = [
          `Tracks all FinOps & engineering capacity tuning recommendations and simulated executions.`,
          `All savings figures are estimated mock values for planning purposes.`,
        ];
        chartTitle = 'Optimization Recommendations';
        chartData = optSnap.recommendations.map((r) => ({
          label: r.targetName.slice(0, 14),
          primary: r.severity === 'High' ? 35 : r.severity === 'Medium' ? 24 : 18,
        }));
        tableHeaders = ['ID', 'Target', 'Type', 'Severity', 'Estimated Improvement', 'Status'];
        tableRows = optSnap.recommendations.map((r) => [
          r.id,
          r.targetName,
          r.resourceType,
          r.severity,
          r.expectedImprovementLabel,
          r.status,
        ]);
        break;

      case 'lineage_impact':
      case 'enterprise_trust':
      default:
        kpis = [
          { label: 'Data Sources', value: String(sources.length), note: 'Registered connectors' },
          { label: 'Mean Quality Score', value: `${avgQuality.toFixed(1)}%`, note: 'Live quality state' },
          { label: 'Recovery Rate', value: `${opsState.recoveryKpis.successRatePct}%`, note: 'Simulated self-healing' },
          { label: 'Audit Trail Events', value: String(auditEvents.length), note: 'Cross-module activity' },
        ];
        summaryPoints = [
          `Consolidated enterprise report integrating ${sources.length} sources, ${pipelines.length} pipelines, ${qualityDatasets.length} datasets, and ${opsState.incidents.length} active incident records.`,
          `Cluster CPU is currently ${resourceSnap.kpis.cpuPct}% and Memory utilization is ${resourceSnap.kpis.memoryPct}%.`,
        ];
        chartTitle = 'Cross-Domain Health Metrics';
        chartData = [
          { label: 'Data Quality', primary: Math.round(avgQuality) },
          { label: 'Recovery Rate', primary: Math.round(opsState.recoveryKpis.successRatePct) },
          { label: 'ML Precision', primary: Math.round(aiSnap.kpis.predictionPrecisionPct) },
          { label: 'Memory Headroom', primary: Math.max(0, 100 - resourceSnap.kpis.memoryPct) },
        ];
        tableHeaders = ['Module', 'Primary Asset / Scope', 'Current State', 'Key Metric'];
        tableRows = [
          ['Data Sources', `${sources.length} registered sources`, 'Connected', `${sources.filter((s) => s.status === 'Connected' || s.status === 'Imported').length} healthy`],
          ['Data Engineering', `${pipelines.length} medallion pipelines`, 'Operational', `${pipelines.filter((p) => p.status === 'Active').length} active`],
          ['Data Quality', `${qualityDatasets.length} monitored datasets`, avgQuality >= 95 ? 'Healthy' : 'Attention', `${avgQuality.toFixed(1)}% avg`],
          ['Resource Intel', 'Cluster Compute & Heap', resourceSnap.kpis.memoryPct > 80 ? 'Warning' : 'Nominal', `CPU ${resourceSnap.kpis.cpuPct}% / Mem ${resourceSnap.kpis.memoryPct}%`],
          ['Incidents & RCA', `${opsState.incidents.length} tracked incidents`, `${opsState.incidentKpis.openIncidents} open`, `${opsState.investigations.length} RCA cases`],
        ];
        break;
    }

    auditService.logEvent({
      user: 'Admin User',
      action: 'Report generated',
      actionType: 'Execute',
      module: 'Reports',
      resource: tpl.name,
      description: `Generated ${params.format} preview for ${tpl.name} (${params.dateRange}, ${params.environment}).`,
    });

    return simulateMockLatency(
      {
        id: `REP-${Date.now().toString().slice(-4)}`,
        title: tpl.name,
        category: tpl.category,
        generatedAt: nowLabel,
        params,
        summaryPoints,
        kpis,
        chartTitle,
        chartData,
        tableHeaders,
        tableRows,
      },
      320
    );
  }

  exportReportCsv(report: GeneratedReportPreview): void {
    exportService.downloadCsv(
      `${report.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`,
      report.tableHeaders,
      report.tableRows
    );
    auditService.logEvent({
      user: 'Admin User',
      action: 'Report exported (CSV)',
      actionType: 'Execute',
      module: 'Reports',
      resource: report.title,
      description: `Downloaded CSV report containing ${report.tableRows.length} rows.`,
    });
  }

  async createSchedule(
    input: Omit<ScheduledReport, 'id' | 'lastRunAt' | 'nextRunAt' | 'historyRuns'>
  ): Promise<ScheduledReport[]> {
    const item: ScheduledReport = {
      ...input,
      id: `SCH-${String(this.schedules.length + 1).padStart(2, '0')}`,
      lastRunAt: 'Not yet run',
      nextRunAt: 'Tomorrow 06:00 UTC',
      historyRuns: [],
    };
    this.schedules = [item, ...this.schedules];
    auditService.logEvent({
      user: 'Admin User',
      action: 'Scheduled report created',
      actionType: 'Create',
      module: 'Reports',
      resource: item.name,
      description: `Created ${item.frequency} ${item.format} schedule for ${item.recipients.length} recipients.`,
    });
    return simulateMockLatency([...this.schedules], 60);
  }

  async toggleSchedule(id: string): Promise<ScheduledReport[]> {
    this.schedules = this.schedules.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    return simulateMockLatency([...this.schedules], 50);
  }

  async updateSchedule(
    id: string,
    patch: Partial<ScheduledReport>
  ): Promise<ScheduledReport[]> {
    this.schedules = this.schedules.map((s) =>
      s.id === id ? { ...s, ...patch } : s
    );
    return simulateMockLatency([...this.schedules], 50);
  }

  async deleteSchedule(id: string): Promise<ScheduledReport[]> {
    this.schedules = this.schedules.filter((s) => s.id !== id);
    return simulateMockLatency([...this.schedules], 50);
  }
}

export const reportService = new ReportService();
