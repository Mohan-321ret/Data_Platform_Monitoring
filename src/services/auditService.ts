import type {
  AuditActionType,
  AuditEventRecord,
  AuditEventStatus,
  AuditOverviewKPIs,
} from '@/src/types';
import { simulateMockLatency } from './apiClient';
import { exportService } from './exportService';

const INITIAL_AUDIT_EVENTS: AuditEventRecord[] = [
  {
    id: 'AUD-1042',
    timestamp: '2026-12-16 10:18:22',
    user: 'Elena Rostova',
    action: 'Recovery action approved',
    actionType: 'Approve',
    module: 'Recovery & Self-Healing',
    resource: 'HEAL-201 / INC-1024',
    description: 'Approved simulated batch size reduction (10,000 -> 2,500) for Customer Silver Transformation.',
    status: 'Success',
    ipAddress: '10.42.18.104',
  },
  {
    id: 'AUD-1041',
    timestamp: '2026-12-16 10:14:05',
    user: 'Admin User',
    action: 'Incident assigned',
    actionType: 'Update',
    module: 'Incident Management',
    resource: 'INC-1024',
    description: 'Assigned critical incident INC-1024 to Elena Rostova for memory pressure investigation.',
    status: 'Success',
    ipAddress: '10.42.18.12',
  },
  {
    id: 'AUD-1040',
    timestamp: '2026-12-16 10:09:41',
    user: 'Sarah Wilson',
    action: 'ML prediction reviewed',
    actionType: 'Detect',
    module: 'AI Intelligence',
    resource: 'PRED-301 (Customer Silver)',
    description: 'Reviewed 91% failure risk forecast and launched correlated Root Cause Analysis.',
    status: 'Success',
    ipAddress: '10.42.19.77',
  },
  {
    id: 'AUD-1039',
    timestamp: '2026-12-16 09:58:12',
    user: 'Alex Morgan',
    action: 'Lineage impact analysis completed',
    actionType: 'Execute',
    module: 'Data Lineage',
    resource: 'ds-customer-silver',
    description: 'Evaluated downstream blast radius across 2 Gold datasets and 3 executive BI dashboards.',
    status: 'Success',
    ipAddress: '10.42.18.51',
  },
  {
    id: 'AUD-1038',
    timestamp: '2026-12-16 09:47:30',
    user: 'System Monitor (Simulated)',
    action: 'Resource anomaly generated',
    actionType: 'Detect',
    module: 'Resource Intelligence',
    resource: 'worker-silver-03',
    description: 'Memory utilization reached 88% during Customer Silver Transformation deduplication stage.',
    status: 'Warning',
    ipAddress: '10.42.0.18',
  },
  {
    id: 'AUD-1037',
    timestamp: '2026-12-16 09:41:09',
    user: 'System Monitor (Simulated)',
    action: 'Schema drift detected',
    actionType: 'Detect',
    module: 'Data Quality',
    resource: 'erp_orders_raw',
    description: 'Column billing_region_code data type shifted from INT to VARCHAR(16) in ERP replication.',
    status: 'Warning',
    ipAddress: '10.42.0.21',
  },
  {
    id: 'AUD-1036',
    timestamp: '2026-12-16 09:32:18',
    user: 'David Lee',
    action: 'Data quality rule added',
    actionType: 'Create',
    module: 'Data Quality',
    resource: 'QR-109 (customer_email_valid)',
    description: 'Created regex completeness and uniqueness rule for Silver customer profile table.',
    status: 'Success',
    ipAddress: '10.42.20.19',
  },
  {
    id: 'AUD-1035',
    timestamp: '2026-12-16 09:20:44',
    user: 'Alex Morgan',
    action: 'Pipeline execution started',
    actionType: 'Execute',
    module: 'Data Engineering',
    resource: 'Customer Silver Transformation',
    description: 'Triggered scheduled Silver cleansing DAG targeting customer_silver dataset.',
    status: 'Success',
    ipAddress: '10.42.18.51',
  },
  {
    id: 'AUD-1034',
    timestamp: '2026-12-16 09:05:11',
    user: 'Alex Morgan',
    action: 'Customer Bronze pipeline created',
    actionType: 'Create',
    module: 'Data Engineering',
    resource: 'Customer Bronze Ingestion',
    description: 'Configured incremental CDC pipeline from PostgreSQL CRM to Bronze lakehouse.',
    status: 'Success',
    ipAddress: '10.42.18.51',
  },
  {
    id: 'AUD-1033',
    timestamp: '2026-12-16 08:48:55',
    user: 'Admin User',
    action: 'PostgreSQL source registered',
    actionType: 'Create',
    module: 'Data Sources',
    resource: 'PostgreSQL CRM',
    description: 'Registered read-only production replica connector and validated mock connection.',
    status: 'Success',
    ipAddress: '10.42.18.12',
  },
  {
    id: 'AUD-1032',
    timestamp: '2026-12-16 08:12:03',
    user: 'Sarah Wilson',
    action: 'Recovery execution completed',
    actionType: 'Execute',
    module: 'Recovery & Self-Healing',
    resource: 'REC-701 / INC-1028',
    description: 'Simulated connector restart restored Marketing Attribution Sync and verified parity.',
    status: 'Success',
    ipAddress: '10.42.19.77',
  },
  {
    id: 'AUD-1031',
    timestamp: '2026-12-16 08:15:27',
    user: 'Sarah Wilson',
    action: 'Incident marked resolved',
    actionType: 'Resolve',
    module: 'Incident Management',
    resource: 'INC-1028',
    description: 'Closed INC-1028 after verification passed all freshness and record-count thresholds.',
    status: 'Success',
    ipAddress: '10.42.19.77',
  },
  {
    id: 'AUD-1030',
    timestamp: '2026-12-16 07:54:10',
    user: 'Unknown Client (Blocked)',
    action: 'Unauthorized token probe',
    actionType: 'Security',
    module: 'Settings',
    resource: 'RBAC Policy Engine',
    description: 'Simulated security policy blocked unauthorized role escalation attempt on Viewer account.',
    status: 'Failed',
    ipAddress: '198.51.100.42',
    isSecurityEvent: true,
  },
  {
    id: 'AUD-1029',
    timestamp: '2026-12-16 07:35:40',
    user: 'Admin User',
    action: 'RBAC matrix updated',
    actionType: 'Security',
    module: 'Settings',
    resource: 'Platform Engineer Role',
    description: 'Confirmed operational Execute & Approve permissions for Recovery & Self-Healing.',
    status: 'Success',
    ipAddress: '10.42.18.12',
    isSecurityEvent: true,
  },
];

function nowTimestamp(): string {
  const d = new Date();
  return d.toISOString().replace('T', ' ').slice(0, 19);
}

class AuditService {
  private events: AuditEventRecord[] = INITIAL_AUDIT_EVENTS.map((e) => ({ ...e }));
  private listeners = new Set<() => void>();

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  logEvent(input: {
    user?: string;
    action: string;
    actionType: AuditActionType;
    module: string;
    resource: string;
    description: string;
    status?: AuditEventStatus;
    ipAddress?: string;
    isSecurityEvent?: boolean;
  }): AuditEventRecord {
    const record: AuditEventRecord = {
      id: `AUD-${1043 + this.events.length}`,
      timestamp: nowTimestamp(),
      user: input.user ?? 'Admin User',
      action: input.action,
      actionType: input.actionType,
      module: input.module,
      resource: input.resource,
      description: input.description,
      status: input.status ?? 'Success',
      ipAddress: input.ipAddress ?? '10.42.18.12',
      isSecurityEvent: input.isSecurityEvent ?? input.actionType === 'Security',
    };
    this.events = [record, ...this.events];
    this.emit();
    return record;
  }

  getEventsSync(): AuditEventRecord[] {
    return [...this.events];
  }

  getKPIsSync(): AuditOverviewKPIs {
    const totalActivities = this.events.length;
    const successfulActivities = this.events.filter((e) => e.status === 'Success').length;
    const failedActivities = this.events.filter((e) => e.status === 'Failed').length;
    const securityEvents = this.events.filter(
      (e) => e.isSecurityEvent || e.actionType === 'Security'
    ).length;
    const usersActiveToday = new Set(
      this.events
        .map((e) => e.user)
        .filter((u) => !u.includes('Unknown') && !u.includes('System Monitor'))
    ).size;

    return {
      totalActivities,
      successfulActivities,
      failedActivities,
      securityEvents,
      usersActiveToday,
    };
  }

  async getAuditLogs(): Promise<{
    kpis: AuditOverviewKPIs;
    events: AuditEventRecord[];
  }> {
    return simulateMockLatency(
      {
        kpis: this.getKPIsSync(),
        events: this.getEventsSync(),
      },
      60
    );
  }

  resetDemoEvents(): void {
    this.events = INITIAL_AUDIT_EVENTS.map((e) => ({ ...e }));
    this.emit();
  }

  exportAuditCsv(records: AuditEventRecord[]): void {
    exportService.downloadCsv(
      `datatrust-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`,
      ['ID', 'Timestamp', 'User', 'Action', 'Type', 'Module', 'Resource', 'Description', 'Status', 'IP Address'],
      records.map((r) => [
        r.id,
        r.timestamp,
        r.user,
        r.action,
        r.actionType,
        r.module,
        r.resource,
        r.description,
        r.status,
        r.ipAddress,
      ])
    );
  }
}

export const auditService = new AuditService();
