import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  Cpu,
  Database,
  FileBarChart2,
  GitFork,
  LayoutDashboard,
  RefreshCw,
  ScrollText,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Workflow,
} from 'lucide-react';
import type { NavItem, NavSection } from '@/src/types';

export const NAVIGATION_SECTIONS: NavSection[] = [
  {
    id: 'main',
    label: 'MAIN',
    items: [
      {
        id: 'command-center',
        label: 'Command Center',
        path: '/dashboard',
        icon: LayoutDashboard,
        section: 'main',
        description:
          'Unified executive command surface aggregating platform trust posture, pipeline health, active anomalies, and autonomous recovery telemetry.',
        plannedPhase: 'Phase 2',
        capabilities: [
          'Enterprise Data Trust Score & SLA posture overview',
          'Live pipeline health, incident velocity, and resource utilization trends',
          'Autonomous self-healing activity feed and executive drill-downs',
        ],
      },
      {
        id: 'data-sources',
        label: 'Data Sources',
        path: '/data-sources',
        icon: Database,
        section: 'main',
        description:
          'Centralized connector registry and ingestion health monitoring across cloud warehouses, operational databases, and streaming brokers.',
        plannedPhase: 'Phase 3',
        capabilities: [
          'Connector catalog for PostgreSQL, Snowflake, Kafka, and object stores',
          'Schema discovery, credential health, and sync cadence telemetry',
          'Source-level throughput, freshness SLA, and connection diagnostics',
        ],
      },
      {
        id: 'data-engineering',
        label: 'Data Engineering',
        path: '/data-engineering',
        icon: Workflow,
        section: 'main',
        description:
          'Orchestration workspace for managing transformation DAGs, Airflow task graphs, schema contracts, and deployment promotions.',
        plannedPhase: 'Phase 3',
        capabilities: [
          'Transformation DAG registry and execution dependency browser',
          'Contract validation gates and versioned pipeline definitions',
          'Run history, retry policies, and task duration distributions',
        ],
      },
      {
        id: 'data-quality',
        label: 'Data Quality',
        path: '/data-quality',
        icon: ShieldCheck,
        section: 'main',
        description:
          'Continuous data trust validation engine tracking completeness, uniqueness, freshness, referential integrity, and schema drift.',
        plannedPhase: 'Phase 4',
        capabilities: [
          'Automated rule suites for null rates, schema drift, and distribution shifts',
          'Dataset-level trust scores and column profiling histories',
          'Policy breach thresholds with downstream blast-radius tagging',
        ],
      },
      {
        id: 'pipeline-observability',
        label: 'Pipeline Observability',
        path: '/pipeline-observability',
        icon: Activity,
        section: 'main',
        description:
          'Real-time operational telemetry for batch and streaming pipelines, SLA latency tracking, and bottleneck isolation.',
        plannedPhase: 'Phase 4',
        capabilities: [
          'End-to-end DAG execution timeline and latency percentile monitoring',
          'Worker queue depth, backpressure alerts, and throughput metrics',
          'Task-level log inspection and failure signature tagging',
        ],
      },
      {
        id: 'resource-intelligence',
        label: 'Resource Intelligence',
        path: '/resource-intelligence',
        icon: Cpu,
        section: 'main',
        description:
          'Infrastructure telemetry and predictive workload profiling across compute clusters, memory pools, and storage tiers.',
        plannedPhase: 'Phase 5',
        capabilities: [
          'Cluster CPU, memory, and I/O saturation forecasting',
          'Workload-to-cost attribution per pipeline and business domain',
          'Anomaly detection for runaway queries and resource contention',
        ],
      },
    ],
  },
  {
    id: 'intelligence',
    label: 'INTELLIGENCE',
    items: [
      {
        id: 'data-lineage',
        label: 'Data Lineage',
        path: '/data-lineage',
        icon: GitFork,
        section: 'intelligence',
        description:
          'Interactive column- and table-level dependency graph tracing data provenance from raw sources to downstream ML and BI consumers.',
        plannedPhase: 'Phase 6',
        capabilities: [
          'Interactive DAG graph canvas powered by React Flow',
          'Upstream root-source tracing and downstream impact radius analysis',
          'Lineage overlay for active data quality warnings and schema changes',
        ],
      },
      {
        id: 'ai-intelligence',
        label: 'AI Intelligence Center',
        path: '/ai-intelligence',
        icon: BrainCircuit,
        section: 'intelligence',
        description:
          'Adaptive machine learning control center managing anomaly detection models, drift baselines, and predictive failure forecasts.',
        plannedPhase: 'Phase 6',
        capabilities: [
          'Adaptive ML anomaly scoring models and confidence calibration',
          'Predictive SLA breach forecasting before pipeline failure occurs',
          'Model retraining schedules, precision/recall telemetry, and feature weights',
        ],
      },
      {
        id: 'root-cause-analysis',
        label: 'Root Cause Analysis',
        path: '/root-cause-analysis',
        icon: Sparkles,
        section: 'intelligence',
        description:
          'Automated correlation engine isolating upstream code deploys, schema mutations, and infrastructure faults behind data incidents.',
        plannedPhase: 'Phase 7',
        capabilities: [
          'Causal correlation timeline across deploys, schemas, and infra events',
          'Probable root-cause ranking with supporting telemetry evidence',
          'Blast-radius mapping to affected tables, dashboards, and models',
        ],
      },
    ],
  },
  {
    id: 'operations',
    label: 'OPERATIONS',
    items: [
      {
        id: 'incidents',
        label: 'Incident Management',
        path: '/incidents',
        icon: AlertTriangle,
        section: 'operations',
        description:
          'Triage and lifecycle coordination for data reliability incidents, severity escalation, ownership assignment, and SLA tracking.',
        plannedPhase: 'Phase 7',
        capabilities: [
          'Active incident queue with severity classification and owner assignment',
          'MTTD / MTTR reliability metrics and escalation workflow tracking',
          'Integrated root-cause context and post-incident review logs',
        ],
      },
      {
        id: 'recovery',
        label: 'Recovery & Self-Healing',
        path: '/recovery',
        icon: RefreshCw,
        section: 'operations',
        description:
          'Autonomous remediation engine orchestrating safe retries, fallback routing, schema quarantine, and deterministic backfill playbooks.',
        plannedPhase: 'Phase 8',
        capabilities: [
          'Policy-driven self-healing playbooks with approval guardrails',
          'Automated replay, circuit-breaking, and quarantine execution logs',
          'Verification checks confirming data parity after remediation',
        ],
      },
      {
        id: 'resource-optimization',
        label: 'Resource Optimization',
        path: '/resource-optimization',
        icon: SlidersHorizontal,
        section: 'operations',
        description:
          'Predictive right-sizing and scheduling optimizer reducing cloud compute waste while preserving strict pipeline SLA guarantees.',
        plannedPhase: 'Phase 8',
        capabilities: [
          'Automated cluster autoscaling recommendations and spot-tier policies',
          'Projected cost savings vs. SLA latency impact simulations',
          'One-click optimization policy approval and rollback controls',
        ],
      },
      {
        id: 'audit-logs',
        label: 'Audit Logs',
        path: '/audit-logs',
        icon: ScrollText,
        section: 'operations',
        description:
          'Immutable enterprise audit trail capturing user actions, autonomous self-healing executions, policy edits, and access events.',
        plannedPhase: 'Phase 9',
        capabilities: [
          'Tamper-evident chronological activity log with actor and target filtering',
          'Human vs. autonomous agent action attribution and diff inspection',
          'Compliance export packages for SOC 2 and internal governance',
        ],
      },
    ],
  },
  {
    id: 'system',
    label: 'SYSTEM',
    items: [
      {
        id: 'reports',
        label: 'Reports',
        path: '/reports',
        icon: FileBarChart2,
        section: 'system',
        description:
          'Scheduled executive reliability digests, SLA compliance summaries, and resource efficiency briefings.',
        plannedPhase: 'Phase 9',
        capabilities: [
          'Weekly and monthly Data Trust executive scorecards',
          'Custom report builder across quality, incident, and FinOps dimensions',
          'Automated PDF/CSV distribution schedules for stakeholders',
        ],
      },
      {
        id: 'settings',
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        section: 'system',
        description:
          'Workspace configuration for appearance, navigation defaults, notification routing, and upcoming platform integrations.',
        plannedPhase: 'Phase 1 / Phase 10',
        capabilities: [
          'Active Phase 1 workspace theme and sidebar layout preferences',
          'Notification routing, threshold policies, and RBAC configuration (upcoming)',
          'API endpoints and enterprise SSO integration settings (upcoming)',
        ],
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAVIGATION_SECTIONS.flatMap((section) => section.items);

export function getNavItemByPath(pathname: string): NavItem | undefined {
  return ALL_NAV_ITEMS.find((item) => item.path === pathname);
}

export function getSectionById(sectionId: string): NavSection | undefined {
  return NAVIGATION_SECTIONS.find((section) => section.id === sectionId);
}
