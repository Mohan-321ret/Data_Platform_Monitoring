import type {
  InvestigationCase,
  RCACategoryBreakdownItem,
  RCAInvestigationKPIs,
  RCATrendPoint,
  RCAWorkflowStage,
} from '@/src/types';

export const BASE_RCA_KPIS: RCAInvestigationKPIs = {
  totalInvestigations: 48,
  activeInvestigations: 8,
  rootCausesIdentified: 36,
  pendingInvestigation: 5,
  highConfidenceFindings: 29,
  avgInvestigationMinutes: 3.8,
};

export const RCA_TREND_7D: RCATrendPoint[] = [
  { day: 'Dec 10', investigations: 5, identified: 4 },
  { day: 'Dec 11', investigations: 7, identified: 6 },
  { day: 'Dec 12', investigations: 6, identified: 5 },
  { day: 'Dec 13', investigations: 4, identified: 4 },
  { day: 'Dec 14', investigations: 8, identified: 6 },
  { day: 'Dec 15', investigations: 9, identified: 7 },
  { day: 'Dec 16', investigations: 9, identified: 8 },
];

export const RCA_CATEGORY_SUMMARY: RCACategoryBreakdownItem[] = [
  { category: 'Pipeline Execution Failure', count: 12, pct: 25 },
  { category: 'Memory Exhaustion', count: 9, pct: 19 },
  { category: 'Schema Drift', count: 8, pct: 17 },
  { category: 'Data Quality Failure', count: 7, pct: 15 },
  { category: 'High CPU Utilization', count: 4, pct: 8 },
  { category: 'Database Connection Issues', count: 3, pct: 6 },
  { category: 'Storage Bottlenecks', count: 3, pct: 6 },
  { category: 'Upstream Dependency Failure', count: 2, pct: 4 },
];

export function buildNineRcaStages(
  completedUpTo: number,
  runningIndex?: number
): RCAWorkflowStage[] {
  const templates = [
    {
      name: 'Issue Detection',
      summary: 'Captured trigger alert signature and correlated incident boundary.',
      timestamp: '10:12:04',
      durationSec: 12,
    },
    {
      name: 'Context Collection',
      summary: 'Aggregated pipeline metadata, Spark metrics, and dataset partitions.',
      timestamp: '10:12:22',
      durationSec: 18,
    },
    {
      name: 'Historical Analysis',
      summary: 'Compared current execution profile against 14-day rolling baseline.',
      timestamp: '10:12:49',
      durationSec: 27,
    },
    {
      name: 'Pipeline Analysis',
      summary: 'Inspected DAG stage durations, shuffle spill volume, and retry logs.',
      timestamp: '10:13:20',
      durationSec: 31,
    },
    {
      name: 'Resource Analysis',
      summary: 'Evaluated executor heap memory, CPU utilization, disk I/O, and DB pools.',
      timestamp: '10:13:54',
      durationSec: 34,
    },
    {
      name: 'Data Quality Analysis',
      summary: 'Checked completeness, uniqueness, null bursts, and schema contract parity.',
      timestamp: '10:14:19',
      durationSec: 25,
    },
    {
      name: 'Lineage Impact Analysis',
      summary: 'Traversed upstream feeds and downstream Gold / BI dependencies.',
      timestamp: '10:14:43',
      durationSec: 24,
    },
    {
      name: 'Root Cause Identification',
      summary: 'Ranked probable root causes by multi-signal correlation strength.',
      timestamp: '10:15:18',
      durationSec: 35,
    },
    {
      name: 'Recommended Actions',
      summary: 'Generated controlled healing options for human review and approval.',
      timestamp: '10:15:40',
      durationSec: 22,
    },
  ];

  return templates.map((tpl, idx) => {
    const step = idx + 1;
    let status: RCAWorkflowStage['status'] = 'Pending';
    if (step <= completedUpTo) {
      status = 'Completed';
    } else if (runningIndex === step) {
      status = 'Running';
    }
    return {
      id: `stage-${step}`,
      stepNumber: step,
      name: tpl.name,
      status,
      durationSec: status === 'Completed' ? tpl.durationSec : undefined,
      summary: tpl.summary,
      timestamp: status === 'Pending' ? '—' : tpl.timestamp,
    };
  });
}

export const INITIAL_INVESTIGATIONS: InvestigationCase[] = [
  {
    id: 'INV-901',
    name: 'Customer Silver Memory Pressure Investigation',
    incidentId: 'INC-1024',
    issueType: 'Resource bottleneck',
    relatedPipeline: 'Customer Silver Transformation',
    relatedDataset: 'customer_raw',
    relatedResource: 'spark-worker-pool-04 (Memory)',
    description:
      'Pipeline execution failed because executor memory utilization exceeded its expected operating range (88% observed vs 60% expected) alongside +35% upstream record growth.',
    timeRange: 'Last 2 hours (08:30 – 10:30 UTC)',
    status: 'Completed',
    createdAt: '2026-12-16 10:12 UTC',
    primaryRootCause:
      'Memory pressure during the Silver transformation, potentially amplified by increased input data volume (+35% in customer_raw) and prolonged shuffle stage duration.',
    overallConfidencePct: 94,
    affectedComponents: [
      'Customer Silver Transformation',
      'spark-worker-pool-04',
      'customer_raw (Bronze)',
      'customer_cleaned (Silver)',
    ],
    downstreamImpact: [
      'customer_cleaned (Silver)',
      'customer_360 (Gold)',
      'Executive Churn BI Dashboard',
    ],
    contributingFactors: [
      'Executor memory pressure reached 88% against a 60% operating baseline',
      'Silver deduplication join ran 12 minutes compared to 5-minute historical average',
      'Upstream customer_raw dataset volume jumped 35% during morning CRM sync',
    ],
    stages: buildNineRcaStages(9),
    findings: [
      {
        id: 'FND-1024-1',
        rank: 1,
        title: 'Finding 1 — Memory Pressure',
        category: 'Memory Exhaustion',
        resourceOrAsset: 'Memory (spark-worker-pool-04)',
        observedMetric: '88%',
        expectedMetric: '60%',
        severity: 'Critical',
        confidencePct: 94,
        status: 'Confirmed',
        explanation:
          'Simulated heuristic score based on strong temporal alignment between heap saturation at 10:06 UTC and task OOM failure at 10:12 UTC. Treated as high-probability hypothesis pending executor GC dump confirmation.',
        supportingSignals: [
          'Memory utilization climbed from 60% to 88% within 6 minutes of Silver start',
          'Garbage collection pause overhead exceeded 18% threshold on executor-03',
          'ML predictor DT-FailureGuard-XGB flagged 82% failure probability prior to crash',
        ],
        contradictingSignals: [
          'Cluster CPU remained moderate at 66% throughout the window',
        ],
        missingEvidence: [
          'Full JVM heap histogram dump from terminated container executor-03',
        ],
        verificationSteps: [
          'Compare heap footprint with reduced batch size (50k vs 150k rows)',
          'Inspect shuffle partition skew metrics on customer_account_id',
        ],
      },
      {
        id: 'FND-1024-2',
        rank: 2,
        title: 'Finding 2 — Transformation Inefficiency',
        category: 'Pipeline Execution Failure',
        resourceOrAsset: 'Customer Silver Transformation',
        observedMetric: '12 minutes',
        expectedMetric: '5 minutes',
        severity: 'High',
        confidencePct: 87,
        status: 'Pending Review',
        explanation:
          'Execution duration expanded to 2.4x historical average prior to termination, indicating shuffle spill and inefficient sort-merge join behavior.',
        supportingSignals: [
          'Execution time reached 12 min vs 5 min 14-day rolling average',
          'Intermediate shuffle spill written to disk increased 3.1x',
        ],
        contradictingSignals: [
          'No SQL transformation code changes deployed in the past 48 hours',
        ],
        missingEvidence: [
          'Spark stage-level SQL physical plan DAG export',
        ],
        verificationSteps: [
          'Review join strategy and partition count configuration',
          'Verify whether intermediate caching steps can be pruned',
        ],
      },
      {
        id: 'FND-1024-3',
        rank: 3,
        title: 'Finding 3 — Upstream Data Growth',
        category: 'Upstream Dependency Failure',
        resourceOrAsset: 'customer_raw',
        observedMetric: '+35% records',
        expectedMetric: '±8% daily variance',
        severity: 'High',
        confidencePct: 82,
        status: 'Pending Review',
        explanation:
          'Customer Bronze ingestion landed 35% more records at 10:00–10:02 UTC than typical weekday batches, magnifying memory pressure in downstream Silver joins.',
        supportingSignals: [
          'customer_raw row count rose 35% immediately after 10:00 UTC Bronze ingestion',
          'Lineage dependency confirms Customer Silver Transformation reads full delta window',
        ],
        contradictingSignals: [
          'Bronze ingestion itself completed within normal SLA without failing',
        ],
        missingEvidence: [
          'Upstream CRM campaign batch manifest confirming expected surge vs duplicate replay',
        ],
        verificationSteps: [
          'Validate deduplication ratio in customer_raw partition 2026-12-16',
        ],
      },
    ],
    evidence: [
      {
        id: 'EV-1',
        timestamp: '10:00',
        relativeTime: 'T-12m',
        sourceModule: 'Pipeline Observability',
        signalName: 'Customer Bronze ingestion completed',
        observedMetric: 'Completed (3m 04s)',
        expectedMetric: '3m 00s',
        deviation: '+2%',
        relevance: 'Contextual',
        summary: 'Customer Bronze ingestion completed cleanly and wrote raw CRM batch.',
      },
      {
        id: 'EV-2',
        timestamp: '10:02',
        relativeTime: 'T-10m',
        sourceModule: 'Data Quality',
        signalName: 'Dataset volume spike on customer_raw',
        observedMetric: '+35% rows',
        expectedMetric: '±8% variance',
        deviation: '+27% above band',
        relevance: 'Supporting',
        summary: 'Customer dataset volume increased sharply immediately before Silver run.',
      },
      {
        id: 'EV-3',
        timestamp: '10:04',
        relativeTime: 'T-08m',
        sourceModule: 'Pipeline Observability',
        signalName: 'Silver transformation started',
        observedMetric: 'Running (128 partitions)',
        expectedMetric: 'Running',
        deviation: 'Nominal start',
        relevance: 'Contextual',
        summary: 'Customer Silver Transformation began processing expanded Bronze partition.',
      },
      {
        id: 'EV-4',
        timestamp: '10:06',
        relativeTime: 'T-06m',
        sourceModule: 'Resource Intelligence',
        signalName: 'Memory utilization surge',
        observedMetric: '88% heap usage',
        expectedMetric: '60% heap usage',
        deviation: '+28% (+46.7% rel)',
        relevance: 'Primary',
        summary: 'Memory utilization increased rapidly across spark-worker-pool-04.',
      },
      {
        id: 'EV-5',
        timestamp: '10:09',
        relativeTime: 'T-03m',
        sourceModule: 'AI Intelligence',
        signalName: 'Execution duration & predictive risk alert',
        observedMetric: '12m duration (82% fail prob)',
        expectedMetric: '5m duration',
        deviation: '+140% duration',
        relevance: 'Primary',
        summary: 'Execution duration exceeded normal range; ML model raised OOM warning.',
      },
      {
        id: 'EV-6',
        timestamp: '10:12',
        relativeTime: 'T+00m',
        sourceModule: 'Pipeline Observability',
        signalName: 'Pipeline failed (OOM exit 137)',
        observedMetric: 'Failed',
        expectedMetric: 'Successful',
        deviation: 'SLA breach',
        relevance: 'Primary',
        summary: 'Customer Silver Transformation terminated due to memory exhaustion.',
      },
    ],
    notes: [
      'Initial simulated correlation confirms memory pressure aligns with +35% CRM batch surge.',
    ],
  },
  {
    id: 'INV-902',
    name: 'Inventory Schema Drift Impact Investigation',
    incidentId: 'INC-1026',
    issueType: 'Schema drift event',
    relatedPipeline: 'Inventory Synchronization',
    relatedDataset: 'inventory_raw',
    relatedResource: 'erp-kafka-stream-02',
    description:
      'Upstream ERP feed emitted string tier tokens into INT32 column warehouse_sku_tier, breaking Silver schema validation.',
    timeRange: 'Last 4 hours',
    status: 'Completed',
    createdAt: '2026-12-16 08:56 UTC',
    primaryRootCause:
      'Unannounced producer type change on warehouse_sku_tier in ERP Kafka feed breaking strict INT32 projection.',
    overallConfidencePct: 96,
    affectedComponents: [
      'inventory_raw',
      'Inventory Synchronization',
      'Financial Reporting ETL (Queued)',
    ],
    downstreamImpact: [
      'inventory_silver',
      'inventory_gold_rollup',
      'Supply Chain Executive Dashboard',
    ],
    contributingFactors: [
      'Producer adapter deployment rolled out without Schema Registry bump',
      'Strict cast policy aborted Silver batch instead of quarantining invalid rows',
    ],
    stages: buildNineRcaStages(9),
    findings: [
      {
        id: 'FND-1026-1',
        rank: 1,
        title: 'Finding 1 — Incompatible Column Type Mutation',
        category: 'Schema Drift',
        resourceOrAsset: 'inventory_raw.warehouse_sku_tier',
        observedMetric: 'STRING ("TIER_A")',
        expectedMetric: 'INT32 (1..5)',
        severity: 'Critical',
        confidencePct: 96,
        status: 'Confirmed',
        explanation:
          'Deterministic schema diff directly detected string literal values inside contracted integer field at Kafka offset 491,208.',
        supportingSignals: [
          'Schema Guard captured 100% parse error on literal "TIER_A"',
          'Failure started 2 minutes after producer adapter v3.12 rollout',
        ],
        contradictingSignals: [],
        missingEvidence: [
          'ERP upstream release notes confirming whether numeric codes will be restored',
        ],
        verificationSteps: [
          'Validate backward-compatibility rule in Schema Registry',
          'Test mapping override ("TIER_A" -> 1) on quarantined events',
        ],
      },
    ],
    evidence: [
      {
        id: 'EV-201',
        timestamp: '08:45',
        relativeTime: 'T-09m',
        sourceModule: 'Schema Intelligence',
        signalName: 'ERP Kafka producer v3.12 rollout',
        observedMetric: 'v3.12 active',
        expectedMetric: 'v3.11 schema',
        deviation: 'Unregistered change',
        relevance: 'Primary',
        summary: 'Producer began emitting string tier labels.',
      },
      {
        id: 'EV-202',
        timestamp: '08:52',
        relativeTime: 'T-02m',
        sourceModule: 'Data Quality',
        signalName: 'Schema contract failure on inventory_raw',
        observedMetric: '3.8% invalid cast rows',
        expectedMetric: '0% cast errors',
        deviation: '+3.8% errors',
        relevance: 'Primary',
        summary: 'Strict validation flagged INT32 coercion failure.',
      },
      {
        id: 'EV-203',
        timestamp: '08:54',
        relativeTime: 'T+00m',
        sourceModule: 'Pipeline Observability',
        signalName: 'Inventory Synchronization failed',
        observedMetric: 'Failed (1m 37s)',
        expectedMetric: 'Successful',
        deviation: 'Aborted',
        relevance: 'Primary',
        summary: 'Downstream Financial Reporting ETL automatically held.',
      },
    ],
    notes: [],
  },
  {
    id: 'INV-903',
    name: 'Sales Bronze Latency & Delay Investigation',
    incidentId: 'INC-1025',
    issueType: 'Pipeline failure',
    relatedPipeline: 'Sales Bronze Ingestion',
    relatedDataset: 'sales_raw',
    relatedResource: 'db-conn-pool-sales',
    description:
      'Sales Bronze Ingestion delayed by 18 minutes due to elevated source database connection wait queue and duplicate regional keys.',
    timeRange: 'Last 6 hours',
    status: 'Pending Review',
    createdAt: '2026-12-16 09:42 UTC',
    primaryRootCause:
      'Source Postgres read-replica connection saturation combined with missing billing_region_code in APAC batch.',
    overallConfidencePct: 84,
    affectedComponents: ['Sales Bronze Ingestion', 'sales_raw', 'db-conn-pool-sales'],
    downstreamImpact: ['Sales Gold Aggregation', 'Regional Revenue BI'],
    contributingFactors: [
      'Read-replica pool saturation hit 92% active connections',
      'APAC POS batch omitted billing_region_code on promo SKUs',
    ],
    stages: buildNineRcaStages(9),
    findings: [
      {
        id: 'FND-1025-1',
        rank: 1,
        title: 'Finding 1 — Database Connection Pool Saturation',
        category: 'Database Connection Issues',
        resourceOrAsset: 'db-conn-pool-sales',
        observedMetric: '46 / 50 active (14 queued)',
        expectedMetric: '22 / 50 active',
        severity: 'Medium',
        confidencePct: 84,
        status: 'Pending Review',
        explanation:
          'Concurrent analytics exports contended for the same Postgres read replica during morning ingestion window.',
        supportingSignals: [
          'Connection wait time rose from 18 ms to 1,420 ms',
          'Ingestion throughput dropped 44% between 09:20 and 09:38 UTC',
        ],
        contradictingSignals: ['CPU on ingestion workers stayed under 45%'],
        missingEvidence: ['pg_stat_activity snapshot from source replica'],
        verificationSteps: ['Stagger ad-hoc BI extract schedule away from 09:00 UTC'],
      },
    ],
    evidence: [
      {
        id: 'EV-301',
        timestamp: '09:20',
        relativeTime: 'T-18m',
        sourceModule: 'Database Pool',
        signalName: 'Read-replica pool saturation',
        observedMetric: '92% pool used',
        expectedMetric: '44% pool used',
        deviation: '+48%',
        relevance: 'Primary',
        summary: 'Concurrent queries delayed CDC cursor reads.',
      },
      {
        id: 'EV-302',
        timestamp: '09:38',
        relativeTime: 'T+00m',
        sourceModule: 'Pipeline Observability',
        signalName: 'Sales Bronze SLA delay alert',
        observedMetric: '18m delay',
        expectedMetric: '< 5m SLA',
        deviation: '+13m late',
        relevance: 'Primary',
        summary: 'Triggered warning incident INC-1025.',
      },
    ],
    notes: [],
  },
];
