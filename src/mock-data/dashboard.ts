import type {
  CustomDateRange,
  DashboardSnapshot,
  DateRangeKey,
  PipelineExecutionRecord,
  PipelineTrendPoint,
  QualityTrendPoint,
  ResourceTrendPoint,
} from '@/src/types';

const BASE_PIPELINE_EXECUTIONS: PipelineExecutionRecord[] = [
  {
    id: 'run-9041',
    pipelineName: 'Customer Bronze Ingestion',
    source: 'PostgreSQL CRM',
    status: 'Successful',
    startTime: '2026-12-16 09:42:10',
    durationSeconds: 184,
    durationFormatted: '3m 04s',
    recordsProcessed: 1482310,
    owner: 'Data Ingestion Team',
    slaTarget: '5m 00s',
    notes: 'Incremental CDC batch completed within SLA with zero schema discrepancies.',
  },
  {
    id: 'run-9040',
    pipelineName: 'Customer Silver Transformation',
    source: 'Bronze Lakehouse',
    status: 'Running',
    startTime: '2026-12-16 10:08:22',
    durationSeconds: 412,
    durationFormatted: '6m 52s',
    recordsProcessed: 964120,
    owner: 'Core Analytics Eng',
    slaTarget: '6m 00s',
    notes: 'Elevated executor heap utilization detected during deduplication window.',
  },
  {
    id: 'run-9039',
    pipelineName: 'Sales Gold Aggregation',
    source: 'Silver Revenue Mart',
    status: 'Successful',
    startTime: '2026-12-16 09:15:00',
    durationSeconds: 245,
    durationFormatted: '4m 05s',
    recordsProcessed: 628450,
    owner: 'Revenue Intelligence',
    slaTarget: '8m 00s',
    notes: 'Daily regional rollups published to executive BI serving layer.',
  },
  {
    id: 'run-9038',
    pipelineName: 'Inventory Synchronization',
    source: 'ERP Kafka Stream',
    status: 'Failed',
    startTime: '2026-12-16 08:54:18',
    durationSeconds: 97,
    durationFormatted: '1m 37s',
    recordsProcessed: 118400,
    owner: 'Supply Chain Data',
    slaTarget: '3m 00s',
    notes: 'Task failed on upstream schema type mismatch in warehouse_sku_tier.',
  },
  {
    id: 'run-9037',
    pipelineName: 'Product Data Validation',
    source: 'Catalog Snowflake',
    status: 'Successful',
    startTime: '2026-12-16 08:30:05',
    durationSeconds: 132,
    durationFormatted: '2m 12s',
    recordsProcessed: 412890,
    owner: 'Data Governance',
    slaTarget: '4m 00s',
    notes: 'All 48 completeness and referential integrity assertions passed.',
  },
  {
    id: 'run-9036',
    pipelineName: 'Financial Reporting ETL',
    source: 'SAP General Ledger',
    status: 'Queued',
    startTime: '2026-12-16 10:25:00',
    durationSeconds: 0,
    durationFormatted: '—',
    recordsProcessed: 0,
    owner: 'FinOps Engineering',
    slaTarget: '10m 00s',
    notes: 'Waiting on upstream Inventory Synchronization recovery checkpoint.',
  },
  {
    id: 'run-9035',
    pipelineName: 'Customer Churn Feature Store',
    source: 'Silver Customer 360',
    status: 'Successful',
    startTime: '2026-12-16 07:50:11',
    durationSeconds: 318,
    durationFormatted: '5m 18s',
    recordsProcessed: 785400,
    owner: 'ML Platform',
    slaTarget: '7m 00s',
    notes: 'Updated behavioral rolling windows for production inference.',
  },
  {
    id: 'run-9034',
    pipelineName: 'Order Fulfillment Telemetry',
    source: 'Logistics Event Hub',
    status: 'Failed',
    startTime: '2026-12-16 07:12:44',
    durationSeconds: 146,
    durationFormatted: '2m 26s',
    recordsProcessed: 204190,
    owner: 'Supply Chain Data',
    slaTarget: '5m 00s',
    notes: 'Partition timeout while compacting late-arriving carrier events.',
  },
  {
    id: 'run-9033',
    pipelineName: 'Marketing Attribution Sync',
    source: 'AdTech S3 Bucket',
    status: 'Successful',
    startTime: '2026-12-16 06:40:00',
    durationSeconds: 209,
    durationFormatted: '3m 29s',
    recordsProcessed: 1120540,
    owner: 'Growth Analytics',
    slaTarget: '6m 00s',
    notes: 'Multi-touch attribution partitions verified against daily spend totals.',
  },
  {
    id: 'run-9032',
    pipelineName: 'Clickstream Sessionization',
    source: 'Edge WebSocket Collector',
    status: 'Running',
    startTime: '2026-12-16 10:18:04',
    durationSeconds: 265,
    durationFormatted: '4m 25s',
    recordsProcessed: 2390110,
    owner: 'Streaming Infra',
    slaTarget: '8m 00s',
    notes: 'Micro-batch window #482 processing at nominal watermark lag.',
  },
];

const PIPELINE_TRENDS_BY_RANGE: Record<DateRangeKey, PipelineTrendPoint[]> = {
  '24h': [
    { label: '00:00', successful: 18, failed: 1, total: 19 },
    { label: '04:00', successful: 22, failed: 1, total: 23 },
    { label: '08:00', successful: 31, failed: 2, total: 33 },
    { label: '12:00', successful: 28, failed: 2, total: 30 },
    { label: '16:00', successful: 35, failed: 1, total: 36 },
    { label: '20:00', successful: 26, failed: 1, total: 27 },
  ],
  '7d': [
    { label: 'Dec 10', successful: 108, failed: 5, total: 113 },
    { label: 'Dec 11', successful: 114, failed: 4, total: 118 },
    { label: 'Dec 12', successful: 110, failed: 7, total: 117 },
    { label: 'Dec 13', successful: 119, failed: 3, total: 122 },
    { label: 'Dec 14', successful: 116, failed: 6, total: 122 },
    { label: 'Dec 15', successful: 121, failed: 5, total: 126 },
    { label: 'Dec 16', successful: 112, failed: 8, total: 120 },
  ],
  '30d': [
    { label: 'Wk 1', successful: 742, failed: 29, total: 771 },
    { label: 'Wk 2', successful: 768, failed: 24, total: 792 },
    { label: 'Wk 3', successful: 785, failed: 31, total: 816 },
    { label: 'Wk 4', successful: 812, failed: 21, total: 833 },
  ],
  custom: [
    { label: 'Day 1', successful: 104, failed: 6, total: 110 },
    { label: 'Day 2', successful: 112, failed: 5, total: 117 },
    { label: 'Day 3', successful: 115, failed: 4, total: 119 },
    { label: 'Day 4', successful: 109, failed: 8, total: 117 },
    { label: 'Day 5', successful: 118, failed: 5, total: 123 },
  ],
};

const QUALITY_TRENDS_BY_RANGE: Record<DateRangeKey, QualityTrendPoint[]> = {
  '24h': [
    { label: '00:00', score: 96.4, passRate: 97.1 },
    { label: '04:00', score: 96.1, passRate: 96.8 },
    { label: '08:00', score: 95.8, passRate: 96.2 },
    { label: '12:00', score: 96.0, passRate: 96.5 },
    { label: '16:00', score: 96.3, passRate: 97.0 },
    { label: '20:00', score: 96.2, passRate: 96.9 },
  ],
  '7d': [
    { label: 'Dec 10', score: 94.8, passRate: 95.4 },
    { label: 'Dec 11', score: 95.1, passRate: 95.9 },
    { label: 'Dec 12', score: 94.6, passRate: 95.1 },
    { label: 'Dec 13', score: 95.7, passRate: 96.4 },
    { label: 'Dec 14', score: 95.9, passRate: 96.6 },
    { label: 'Dec 15', score: 96.4, passRate: 97.1 },
    { label: 'Dec 16', score: 96.2, passRate: 96.9 },
  ],
  '30d': [
    { label: 'Wk 1', score: 93.4, passRate: 94.2 },
    { label: 'Wk 2', score: 94.5, passRate: 95.1 },
    { label: 'Wk 3', score: 95.3, passRate: 96.0 },
    { label: 'Wk 4', score: 96.2, passRate: 96.9 },
  ],
  custom: [
    { label: 'Day 1', score: 95.2, passRate: 96.0 },
    { label: 'Day 2', score: 95.6, passRate: 96.3 },
    { label: 'Day 3', score: 95.4, passRate: 96.1 },
    { label: 'Day 4', score: 96.0, passRate: 96.7 },
    { label: 'Day 5', score: 96.2, passRate: 96.9 },
  ],
};

const RESOURCE_TRENDS_BY_RANGE: Record<DateRangeKey, ResourceTrendPoint[]> = {
  '24h': [
    { label: '00:00', cpu: 52, memory: 61, disk: 58, networkMbps: 290 },
    { label: '04:00', cpu: 49, memory: 59, disk: 59, networkMbps: 265 },
    { label: '08:00', cpu: 64, memory: 68, disk: 60, networkMbps: 380 },
    { label: '12:00', cpu: 72, memory: 76, disk: 61, networkMbps: 445 },
    { label: '16:00', cpu: 69, memory: 73, disk: 62, networkMbps: 410 },
    { label: '20:00', cpu: 68, memory: 74, disk: 62, networkMbps: 420 },
  ],
  '7d': [
    { label: 'Dec 10', cpu: 61, memory: 66, disk: 57, networkMbps: 355 },
    { label: 'Dec 11', cpu: 64, memory: 68, disk: 58, networkMbps: 372 },
    { label: 'Dec 12', cpu: 71, memory: 73, disk: 59, networkMbps: 415 },
    { label: 'Dec 13', cpu: 58, memory: 64, disk: 60, networkMbps: 340 },
    { label: 'Dec 14', cpu: 63, memory: 69, disk: 61, networkMbps: 390 },
    { label: 'Dec 15', cpu: 66, memory: 72, disk: 61, networkMbps: 405 },
    { label: 'Dec 16', cpu: 68, memory: 74, disk: 62, networkMbps: 420 },
  ],
  '30d': [
    { label: 'Wk 1', cpu: 59, memory: 64, disk: 54, networkMbps: 330 },
    { label: 'Wk 2', cpu: 62, memory: 67, disk: 57, networkMbps: 365 },
    { label: 'Wk 3', cpu: 65, memory: 70, disk: 60, networkMbps: 395 },
    { label: 'Wk 4', cpu: 68, memory: 74, disk: 62, networkMbps: 420 },
  ],
  custom: [
    { label: 'Day 1', cpu: 60, memory: 66, disk: 59, networkMbps: 360 },
    { label: 'Day 2', cpu: 64, memory: 69, disk: 60, networkMbps: 385 },
    { label: 'Day 3', cpu: 67, memory: 71, disk: 61, networkMbps: 400 },
    { label: 'Day 4', cpu: 70, memory: 75, disk: 62, networkMbps: 430 },
    { label: 'Day 5', cpu: 68, memory: 74, disk: 62, networkMbps: 420 },
  ],
};

function clampScore(value: number, min = 0, max = 100): number {
  return Math.round(Math.min(max, Math.max(min, value)) * 10) / 10;
}

export function buildDashboardSnapshot(
  dateRange: DateRangeKey,
  _customRange?: CustomDateRange,
  refreshCycle = 0
): DashboardSnapshot {
  // Subtle deterministic variation on refresh/range so interactive controls visibly update metrics
  const rangeShift =
    dateRange === '24h' ? 0.3 : dateRange === '30d' ? -0.4 : dateRange === 'custom' ? 0.1 : 0;
  const refreshShift = refreshCycle === 0 ? 0 : refreshCycle % 2 === 1 ? 0.2 : -0.1;

  const overallTrust = clampScore(94.6 + rangeShift + refreshShift);
  const qualityScore = clampScore(96.2 + rangeShift * 0.5 + refreshShift);
  const infraScore = clampScore(91.4 + rangeShift * 0.8 - refreshShift);

  const cpuPct = Math.round(68 + (refreshCycle % 3) - (dateRange === '30d' ? 2 : 0));
  const memPct = Math.round(74 + (refreshCycle % 2) - (dateRange === '24h' ? 1 : 0));
  const diskPct = Math.round(62 + (dateRange === '30d' ? 1 : 0));
  const netMbps = Math.round(420 + (refreshCycle % 4) * 6 - (dateRange === '30d' ? 15 : 0));

  const pipelineTrend = PIPELINE_TRENDS_BY_RANGE[dateRange].map((point, idx) =>
    refreshCycle > 0 && idx === PIPELINE_TRENDS_BY_RANGE[dateRange].length - 1
      ? {
          ...point,
          successful: point.successful + (refreshCycle % 2),
          total: point.total + (refreshCycle % 2),
        }
      : point
  );

  const qualityTrend = QUALITY_TRENDS_BY_RANGE[dateRange];
  const resourceTrend = RESOURCE_TRENDS_BY_RANGE[dateRange].map((pt, idx) =>
    idx === RESOURCE_TRENDS_BY_RANGE[dateRange].length - 1
      ? { ...pt, cpu: cpuPct, memory: memPct, disk: diskPct, networkMbps: netMbps }
      : pt
  );

  const runningCount = 14 + (refreshCycle % 2);
  const failedCount = 8;
  const queuedCount = 6 - (refreshCycle % 2);
  const successfulCount = 128 - runningCount - failedCount - queuedCount;

  return {
    dateRange,
    lastUpdated: new Date().toISOString(),
    trustScore: {
      overallScore: overallTrust,
      previousScore: 92.8,
      statusLabel: 'High Trust Posture',
      statusVariant: 'healthy',
      breakdown: [
        {
          id: 'quality',
          label: 'Data Quality',
          score: 96,
          previousScore: 94.5,
          targetPath: '/data-quality',
          status: 'healthy',
        },
        {
          id: 'reliability',
          label: 'Pipeline Reliability',
          score: 94,
          previousScore: 92.1,
          targetPath: '/pipeline-observability',
          status: 'healthy',
        },
        {
          id: 'infrastructure',
          label: 'Infrastructure Health',
          score: 91,
          previousScore: 92.4,
          targetPath: '/resource-intelligence',
          status: 'warning',
        },
        {
          id: 'freshness',
          label: 'Data Freshness',
          score: 97,
          previousScore: 95.8,
          targetPath: '/data-sources',
          status: 'healthy',
        },
      ],
    },
    kpis: [
      {
        id: 'total-pipelines',
        label: 'Total Pipelines',
        value: '128',
        subtitle: 'Registered pipelines',
        delta: '+4 vs prior period',
        trendDirection: 'up',
        status: 'info',
        targetPath: '/data-engineering',
        iconKey: 'total-pipelines',
      },
      {
        id: 'healthy-pipelines',
        label: 'Healthy Pipelines',
        value: '112',
        subtitle: 'Currently healthy',
        delta: '+2.4% stability',
        trendDirection: 'up',
        status: 'healthy',
        targetPath: '/pipeline-observability',
        iconKey: 'healthy-pipelines',
      },
      {
        id: 'failed-pipelines',
        label: 'Failed Pipelines',
        value: '08',
        subtitle: 'Require investigation',
        delta: '+2 vs prior period',
        trendDirection: 'down',
        status: 'critical',
        targetPath: '/pipeline-observability',
        iconKey: 'failed-pipelines',
      },
      {
        id: 'active-incidents',
        label: 'Active Incidents',
        value: '05',
        subtitle: 'Open incidents',
        delta: '-1 resolved today',
        trendDirection: 'up',
        status: 'warning',
        targetPath: '/incidents',
        iconKey: 'active-incidents',
      },
      {
        id: 'quality-score',
        label: 'Data Quality Score',
        value: `${qualityScore.toFixed(1)}%`,
        subtitle: 'Across monitored datasets',
        delta: '+1.4% vs prior period',
        trendDirection: 'up',
        status: 'healthy',
        targetPath: '/data-quality',
        iconKey: 'quality-score',
      },
      {
        id: 'infra-health',
        label: 'Infrastructure Health',
        value: `${infraScore.toFixed(1)}%`,
        subtitle: 'Resource health score',
        delta: '-1.0% memory pressure',
        trendDirection: 'down',
        status: 'warning',
        targetPath: '/resource-intelligence',
        iconKey: 'infra-health',
      },
    ],
    pipelineDistribution: [
      { name: 'Successful', count: successfulCount, color: '#22c55e' },
      { name: 'Running', count: runningCount, color: '#3b82f6' },
      { name: 'Failed', count: failedCount, color: '#ef4444' },
      { name: 'Queued', count: queuedCount, color: '#f59e0b' },
    ],
    pipelineTrend,
    pipelineExecutions: BASE_PIPELINE_EXECUTIONS,
    dataQuality: {
      overallScore: qualityScore,
      totalDatasets: 64,
      datasetsWithIssues: 6,
      totalValidationFailures: dateRange === '30d' ? 118 : dateRange === '24h' ? 14 : 31,
      trend: qualityTrend,
      issueBreakdown: [
        { id: 'missing', label: 'Missing values', count: 14, percentage: 45 },
        { id: 'duplicates', label: 'Duplicate records', count: 8, percentage: 26 },
        { id: 'formats', label: 'Invalid formats', count: 5, percentage: 16 },
        { id: 'schema', label: 'Schema violations', count: 4, percentage: 13 },
      ],
      recentAlerts: [
        {
          id: 'dq-401',
          dataset: 'erp_inventory_ledger',
          issueType: 'Schema violations',
          severity: 'Critical',
          detectedAt: '18m ago',
          status: 'Open',
        },
        {
          id: 'dq-402',
          dataset: 'customer_profile_silver',
          issueType: 'Duplicate records',
          severity: 'High',
          detectedAt: '44m ago',
          status: 'Investigating',
        },
        {
          id: 'dq-403',
          dataset: 'sales_region_transactions',
          issueType: 'Missing values',
          severity: 'Medium',
          detectedAt: '2h ago',
          status: 'Investigating',
        },
        {
          id: 'dq-404',
          dataset: 'product_catalog_enrichment',
          issueType: 'Invalid formats',
          severity: 'Low',
          detectedAt: '5h ago',
          status: 'Resolved',
        },
      ],
    },
    resourceIntelligence: {
      metrics: [
        {
          id: 'cpu',
          label: 'CPU Utilization',
          currentValue: `${cpuPct}%`,
          numericPercent: cpuPct,
          peakValue: '84%',
          averageValue: '61%',
          status: 'healthy',
          statusLabel: 'Nominal',
        },
        {
          id: 'memory',
          label: 'Memory Utilization',
          currentValue: `${memPct}%`,
          numericPercent: memPct,
          peakValue: '89%',
          averageValue: '67%',
          status: 'warning',
          statusLabel: 'Elevated',
        },
        {
          id: 'disk',
          label: 'Disk I/O & Storage',
          currentValue: `${diskPct}%`,
          numericPercent: diskPct,
          peakValue: '71%',
          averageValue: '58%',
          status: 'healthy',
          statusLabel: 'Nominal',
        },
        {
          id: 'network',
          label: 'Network Throughput',
          currentValue: `${netMbps} Mbps`,
          numericPercent: Math.min(100, Math.round((netMbps / 600) * 100)),
          peakValue: '510 Mbps',
          averageValue: '368 Mbps',
          status: 'healthy',
          statusLabel: 'Nominal',
        },
      ],
      trend: resourceTrend,
      bottleneck: {
        id: 'bn-01',
        pipelineName: 'Customer Silver Transformation',
        summary:
          'Customer Silver Transformation is experiencing unusually high memory consumption.',
        currentMemoryGb: 7,
        historicalAvgGb: 2,
        riskLevel: 'High',
        clusterNode: 'spark-worker-pool-04',
        detectedAt: '12m ago',
        recommendation:
          'Increase shuffle partition count from 128 to 256 and allocate +4 GB executor memory headroom.',
      },
    },
    predictions: [
      {
        id: 'pred-01',
        category: 'Pipeline Failure Prediction',
        headline: 'Customer Silver Transformation',
        summary:
          'Elevated executor heap pressure indicates high likelihood of OOM termination within the next scheduled run.',
        confidenceLabel: 'Failure probability: 82%',
        confidencePercent: 82,
        riskVariant: 'critical',
        affectedAsset: 'Customer Silver Transformation',
        predictedAt: '10:21 UTC',
        modelName: 'DT-FailureGuard-XGB (Simulated)',
        contributingFactors: [
          'Executor memory consumption 3.5x above 14-day rolling baseline',
          'Skewed join key distribution on customer_account_id',
          'GC pause ratio exceeded 18% threshold over last 2 windows',
        ],
        recommendedAction:
          'Enable adaptive query skew mitigation or trigger pre-emptive memory scale-up in Recovery & Self-Healing.',
      },
      {
        id: 'pred-02',
        category: 'Resource Consumption Forecast',
        headline: 'Memory demand expected to increase by 25%',
        summary:
          'Projected end-of-quarter batch backfill overlap will raise peak cluster memory demand across Spark pools.',
        confidenceLabel: 'Confidence: 89%',
        confidencePercent: 89,
        riskVariant: 'warning',
        affectedAsset: 'Analytics Compute Pool (US-West)',
        predictedAt: '10:15 UTC',
        modelName: 'DT-CapacityProphet (Simulated)',
        contributingFactors: [
          'Scheduled Financial Reporting ETL backfill overlaps Silver Transformation window',
          'Historical Q4 concurrency amplification factor (+1.28x)',
        ],
        recommendedAction:
          'Stage an additional 16 GB worker node 20 minutes prior to the 18:00 UTC batch window.',
      },
      {
        id: 'pred-03',
        category: 'Data Volume Forecast',
        headline: 'Expected customer data volume increase of 18%',
        summary:
          'Upstream CRM ingestion stream shows sustained payload growth ahead of seasonal campaign ingestion.',
        confidenceLabel: 'Confidence: 91%',
        confidencePercent: 91,
        riskVariant: 'info',
        affectedAsset: 'Customer Bronze Ingestion',
        predictedAt: '09:50 UTC',
        modelName: 'DT-VolumeForecaster (Simulated)',
        contributingFactors: [
          '7-day moving average row arrival velocity +14.2%',
          'New web telemetry attribute enrichment enabled on CRM webhook',
        ],
        recommendedAction:
          'Pre-provision Bronze Lakehouse compaction cadence from 6h to 3h intervals.',
      },
      {
        id: 'pred-04',
        category: 'Anomaly Detection',
        headline: 'Unusual workload behaviour detected in Sales ETL',
        summary:
          'Task shuffle read bytes diverged 2.4 standard deviations from typical weekday morning execution profile.',
        confidenceLabel: 'Anomaly score: 78%',
        confidencePercent: 78,
        riskVariant: 'warning',
        affectedAsset: 'Sales Gold Aggregation',
        predictedAt: '09:32 UTC',
        modelName: 'DT-IsolationDrift (Simulated)',
        contributingFactors: [
          'Duplicate regional SKU records increased shuffle stage duration by 42%',
          'Unindexed lookup table scan triggered full broadcast fallback',
        ],
        recommendedAction:
          'Inspect duplicate record alerts on sales_region_transactions in Data Quality.',
      },
    ],
    incidents: [
      {
        id: 'INC-1024',
        title: 'Memory consumption anomaly',
        severity: 'High',
        affectedComponent: 'Customer Silver Transformation',
        status: 'Investigating',
        timestamp: '14m ago',
      },
      {
        id: 'INC-1025',
        title: 'Schema drift detected',
        severity: 'Medium',
        affectedComponent: 'Sales Bronze Ingestion',
        status: 'Open',
        timestamp: '48m ago',
      },
      {
        id: 'INC-1026',
        title: 'Pipeline execution failure',
        severity: 'Critical',
        affectedComponent: 'Inventory Gold Aggregation',
        status: 'Recovery Pending',
        timestamp: '1h 20m ago',
      },
    ],
    activities: [
      {
        id: 'act-01',
        type: 'pipeline_completed',
        description: 'Pipeline execution completed for Customer Bronze Ingestion (1.48M rows)',
        timestamp: '18m ago',
        moduleLabel: 'Pipeline Observability',
        modulePath: '/pipeline-observability',
      },
      {
        id: 'act-02',
        type: 'schema_drift',
        description: 'New schema drift detected in erp_inventory_ledger (billing_region_code)',
        timestamp: '35m ago',
        moduleLabel: 'Data Quality',
        modulePath: '/data-quality',
      },
      {
        id: 'act-03',
        type: 'resource_anomaly',
        description: 'Resource anomaly identified on Customer Silver Transformation (7 GB heap)',
        timestamp: '46m ago',
        moduleLabel: 'Resource Intelligence',
        modulePath: '/resource-intelligence',
      },
      {
        id: 'act-04',
        type: 'recovery_approved',
        description: 'Recovery plan approved for stalled warehouse connector SH-042',
        timestamp: '1h 12m ago',
        moduleLabel: 'Recovery & Self-Healing',
        modulePath: '/recovery',
      },
      {
        id: 'act-05',
        type: 'quality_completed',
        description: 'Data quality validation completed across 48 rules on Product Data Validation',
        timestamp: '1h 55m ago',
        moduleLabel: 'Data Quality',
        modulePath: '/data-quality',
      },
    ],
  };
}
