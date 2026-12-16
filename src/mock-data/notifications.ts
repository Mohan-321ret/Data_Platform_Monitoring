import type { NotificationItem } from '@/src/types';

const now = Date.now();
const minutesAgo = (mins: number) => new Date(now - mins * 60 * 1000).toISOString();

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-101',
    title: 'Pipeline latency threshold exceeded',
    message: 'Ingestion DAG customer_events_v3 exceeded 120s SLA window during peak backfill.',
    severity: 'warning',
    category: 'Pipeline Observability',
    timestamp: minutesAgo(14),
    read: false,
    targetPath: '/pipeline-observability',
  },
  {
    id: 'notif-102',
    title: 'Automated recovery playbook completed',
    message: 'Self-healing rule SH-042 restarted stalled warehouse connector and verified row parity.',
    severity: 'success',
    category: 'Recovery & Self-Healing',
    timestamp: minutesAgo(42),
    read: false,
    targetPath: '/recovery',
  },
  {
    id: 'notif-103',
    title: 'Schema drift detected on upstream feed',
    message: 'Nullable column billing_region_code changed type in ERP ledger replication stream.',
    severity: 'critical',
    category: 'Data Quality',
    timestamp: minutesAgo(95),
    read: false,
    targetPath: '/data-quality',
  },
  {
    id: 'notif-104',
    title: 'Predictive compute scaling recommendation',
    message: 'ML capacity forecast suggests shifting Spark executor pool to off-peak tier at 22:00 UTC.',
    severity: 'info',
    category: 'Resource Optimization',
    timestamp: minutesAgo(210),
    read: true,
    targetPath: '/resource-optimization',
  },
  {
    id: 'notif-105',
    title: 'Monthly governance & audit snapshot ready',
    message: 'Compliance lineage verification report for November cycle archived in Audit Logs.',
    severity: 'info',
    category: 'Audit Logs',
    timestamp: minutesAgo(1440),
    read: true,
    targetPath: '/audit-logs',
  },
];
