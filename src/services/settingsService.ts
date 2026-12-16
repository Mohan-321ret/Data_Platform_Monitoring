import type {
  EditableUserProfile,
  EnterpriseUser,
  IntegrationConnectorConfig,
  MonitoringThresholds,
  NotificationPreferenceItem,
  OrganizationSettings,
  PermissionAction,
  PlatformRole,
  RoleModulePermission,
} from '@/src/types';
import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { resourceMonitoringService } from './resourceMonitoringService';

const INITIAL_ORG_SETTINGS: OrganizationSettings = {
  organizationName: 'Aetheris Global Enterprise',
  workspaceName: 'Enterprise Data Trust Core',
  organizationId: 'ORG-ENT-84920',
  industry: 'Financial Services & Retail Analytics',
  timezone: 'UTC',
  dateFormat: 'YYYY-MM-DD',
  defaultEnvironment: 'Production',
  workspaceDescription:
    'Centralized enterprise data observability, medallion quality governance, predictive failure modeling, and human-approved self-healing operations.',
};

const INITIAL_EDITABLE_PROFILE: EditableUserProfile = {
  fullName: 'Admin User',
  email: 'admin.user@aetheris-enterprise.io',
  jobTitle: 'Principal Data Platform Architect',
  department: 'Platform',
  assignedRole: 'Administrator',
  lastLogin: '2026-12-16 08:42 UTC',
  avatarUrl: '',
  initials: 'AU',
  location: 'San Francisco, US',
  timezone: 'UTC',
};

const INITIAL_USERS: EnterpriseUser[] = [
  {
    id: 'USR-001',
    name: 'Admin User',
    email: 'admin.user@aetheris-enterprise.io',
    jobTitle: 'Principal Data Platform Architect',
    department: 'Platform',
    role: 'Administrator',
    status: 'Active',
    lastLogin: '2026-12-16 08:42 UTC',
    initials: 'AU',
  },
  {
    id: 'USR-002',
    name: 'Alex Morgan',
    email: 'alex.morgan@aetheris-enterprise.io',
    jobTitle: 'Staff Data Engineer',
    department: 'Data Engineering',
    role: 'Data Engineer',
    status: 'Active',
    lastLogin: '2026-12-16 09:15 UTC',
    initials: 'AM',
  },
  {
    id: 'USR-003',
    name: 'Sarah Wilson',
    email: 'sarah.wilson@aetheris-enterprise.io',
    jobTitle: 'Lead Platform Reliability Engineer',
    department: 'Infrastructure',
    role: 'Platform Engineer',
    status: 'Active',
    lastLogin: '2026-12-16 08:50 UTC',
    initials: 'SW',
  },
  {
    id: 'USR-004',
    name: 'David Lee',
    email: 'david.lee@aetheris-enterprise.io',
    jobTitle: 'Senior Analytics Engineer',
    department: 'Analytics',
    role: 'Data Analyst',
    status: 'Active',
    lastLogin: '2026-12-16 07:38 UTC',
    initials: 'DL',
  },
  {
    id: 'USR-005',
    name: 'Emma Johnson',
    email: 'emma.johnson@aetheris-enterprise.io',
    jobTitle: 'VP Business Intelligence',
    department: 'Business',
    role: 'Viewer',
    status: 'Active',
    lastLogin: '2026-12-15 17:20 UTC',
    initials: 'EJ',
  },
];

const RBAC_MODULES: Array<{ moduleName: string; route: string }> = [
  { moduleName: 'Command Center', route: '/dashboard' },
  { moduleName: 'Data Sources', route: '/data-sources' },
  { moduleName: 'Data Engineering', route: '/data-engineering' },
  { moduleName: 'Data Quality', route: '/data-quality' },
  { moduleName: 'Pipeline Observability', route: '/pipeline-observability' },
  { moduleName: 'Resource Intelligence', route: '/resource-intelligence' },
  { moduleName: 'Data Lineage', route: '/data-lineage' },
  { moduleName: 'AI Intelligence', route: '/ai-intelligence' },
  { moduleName: 'Root Cause Analysis', route: '/root-cause-analysis' },
  { moduleName: 'Incident Management', route: '/incidents' },
  { moduleName: 'Recovery and Self-Healing', route: '/recovery' },
  { moduleName: 'Resource Optimization', route: '/resource-optimization' },
  { moduleName: 'Audit Logs', route: '/audit-logs' },
  { moduleName: 'Reports', route: '/reports' },
  { moduleName: 'Settings', route: '/settings' },
];

function buildInitialRbac(): Record<PlatformRole, RoleModulePermission[]> {
  const mk = (
    role: PlatformRole
  ): RoleModulePermission[] =>
    RBAC_MODULES.map(({ moduleName, route }) => {
      if (role === 'Administrator') {
        return {
          moduleName,
          route,
          permissions: {
            view: true,
            create: true,
            edit: true,
            delete: true,
            approve: true,
            execute: true,
          },
        };
      }
      if (role === 'Data Engineer') {
        const isInfraOrAdmin =
          moduleName === 'Settings' || moduleName === 'Audit Logs';
        const isEngModule =
          moduleName === 'Data Sources' ||
          moduleName === 'Data Engineering' ||
          moduleName === 'Data Quality' ||
          moduleName === 'Data Lineage';
        return {
          moduleName,
          route,
          permissions: {
            view: true,
            create: isEngModule || moduleName === 'Reports' || moduleName === 'Incident Management',
            edit: isEngModule || moduleName === 'Root Cause Analysis',
            delete: isEngModule,
            approve: moduleName === 'Recovery and Self-Healing',
            execute: !isInfraOrAdmin,
          },
        };
      }
      if (role === 'Platform Engineer') {
        const isOpsModule =
          moduleName === 'Pipeline Observability' ||
          moduleName === 'Resource Intelligence' ||
          moduleName === 'Resource Optimization' ||
          moduleName === 'Incident Management' ||
          moduleName === 'Recovery and Self-Healing' ||
          moduleName === 'Root Cause Analysis';
        return {
          moduleName,
          route,
          permissions: {
            view: true,
            create: isOpsModule || moduleName === 'Reports',
            edit: isOpsModule || moduleName === 'Settings',
            delete: false,
            approve:
              moduleName === 'Recovery and Self-Healing' ||
              moduleName === 'Resource Optimization',
            execute: isOpsModule || moduleName === 'AI Intelligence',
          },
        };
      }
      if (role === 'Data Analyst') {
        const canAuthorReports =
          moduleName === 'Reports' || moduleName === 'Data Quality';
        return {
          moduleName,
          route,
          permissions: {
            view: moduleName !== 'Settings',
            create: canAuthorReports,
            edit: moduleName === 'Data Quality',
            delete: false,
            approve: false,
            execute: moduleName === 'Reports' || moduleName === 'Data Lineage',
          },
        };
      }
      // Viewer — strictly read-only
      return {
        moduleName,
        route,
        permissions: {
          view: moduleName !== 'Settings' && moduleName !== 'Audit Logs',
          create: false,
          edit: false,
          delete: false,
          approve: false,
          execute: false,
        },
      };
    });

  return {
    Administrator: mk('Administrator'),
    'Data Engineer': mk('Data Engineer'),
    'Platform Engineer': mk('Platform Engineer'),
    'Data Analyst': mk('Data Analyst'),
    Viewer: mk('Viewer'),
  };
}

const INITIAL_NOTIFICATION_PREFS: NotificationPreferenceItem[] = [
  {
    id: 'np-1',
    key: 'pipeline_failure',
    label: 'Pipeline failure notifications',
    description: 'Immediate alerts when Bronze, Silver, or Gold ETL runs fail or miss SLA checkpoints.',
    emailEnabled: true,
    inAppEnabled: true,
  },
  {
    id: 'np-2',
    key: 'data_quality',
    label: 'Data quality alerts',
    description: 'Trigger alerts when completeness, uniqueness, or overall dataset trust scores drop below threshold.',
    emailEnabled: true,
    inAppEnabled: true,
  },
  {
    id: 'np-3',
    key: 'schema_drift',
    label: 'Schema drift alerts',
    description: 'Notify stewards when upstream column types, nullability, or additions diverge from contract.',
    emailEnabled: false,
    inAppEnabled: true,
  },
  {
    id: 'np-4',
    key: 'resource_threshold',
    label: 'Resource threshold alerts',
    description: 'Alert when CPU, memory, disk, or database connections breach configured warning/critical thresholds.',
    emailEnabled: true,
    inAppEnabled: true,
  },
  {
    id: 'np-5',
    key: 'ml_prediction',
    label: 'ML prediction alerts',
    description: 'Deliver high-risk failure forecasts and anomaly bursts from Adaptive ML models.',
    emailEnabled: false,
    inAppEnabled: true,
  },
  {
    id: 'np-6',
    key: 'incident',
    label: 'Incident notifications',
    description: 'Notify assigned owners when incidents are opened, escalated, or resolved.',
    emailEnabled: true,
    inAppEnabled: true,
  },
  {
    id: 'np-7',
    key: 'recovery_approval',
    label: 'Recovery approval requests',
    description: 'Require immediate notification whenever a self-healing action awaits human governance sign-off.',
    emailEnabled: true,
    inAppEnabled: true,
  },
];

const INITIAL_MONITORING_THRESHOLDS: MonitoringThresholds = {
  cpuWarningPct: 70,
  cpuCriticalPct: 85,
  memoryWarningPct: 70,
  memoryCriticalPct: 85,
  diskWarningPct: 75,
  diskCriticalPct: 90,
  networkWarningMbps: 750,
  networkCriticalMbps: 920,
  minDataQualityScore: 95,
  maxMissingRecordPct: 1.5,
  maxDuplicateRecordPct: 0.8,
  dataFreshnessLimitMin: 30,
  maxPipelineDurationMin: 10,
  pipelineRetryCount: 3,
  failureNotificationThreshold: 2,
};

const INITIAL_INTEGRATIONS: IntegrationConnectorConfig[] = [
  {
    id: 'int-postgres',
    name: 'PostgreSQL',
    category: 'Relational Store & Metadata Catalog',
    description: 'Read-only metadata inspection and CDC ingestion telemetry source.',
    status: 'Connected',
    lastSynchronization: '2 mins ago',
    endpointUrl: 'postgres://readonly-replica.internal:5432/enterprise_crm',
    syncIntervalMinutes: 5,
    environment: 'Production',
    tlsEnabled: true,
  },
  {
    id: 'int-airflow',
    name: 'Apache Airflow',
    category: 'Pipeline Orchestrator',
    description: 'DAG execution schedule, task duration telemetry, and retry log ingestion.',
    status: 'Connected',
    lastSynchronization: '1 min ago',
    endpointUrl: 'https://airflow.internal.datatrust/api/v1',
    syncIntervalMinutes: 1,
    environment: 'Production',
    tlsEnabled: true,
  },
  {
    id: 'int-prometheus',
    name: 'Prometheus',
    category: 'Metrics & TSDB',
    description: 'Scrapes cAdvisor, Node Exporter, and Spark executor heap/CPU utilization series.',
    status: 'Connected',
    lastSynchronization: '30 secs ago',
    endpointUrl: 'http://prometheus.monitoring.svc:9090',
    syncIntervalMinutes: 1,
    environment: 'Production',
    tlsEnabled: true,
  },
  {
    id: 'int-grafana',
    name: 'Grafana',
    category: 'Observability Dashboards',
    description: 'Synchronizes infrastructure dashboard links and alert rule annotations.',
    status: 'Configured',
    lastSynchronization: '12 mins ago',
    endpointUrl: 'https://grafana.internal.datatrust/api',
    syncIntervalMinutes: 15,
    environment: 'Production',
    tlsEnabled: true,
  },
  {
    id: 'int-minio',
    name: 'MinIO',
    category: 'Object Storage Lakehouse',
    description: 'Monitors Bronze/Silver/Gold Parquet storage partitions and retention capacity.',
    status: 'Connected',
    lastSynchronization: '4 mins ago',
    endpointUrl: 'https://minio-lakehouse.internal:9000',
    syncIntervalMinutes: 10,
    environment: 'Production',
    tlsEnabled: true,
  },
  {
    id: 'int-openlineage',
    name: 'OpenLineage',
    category: 'Lineage Graph Metadata',
    description: 'Captures column-level and dataset-level job lineage events across medallion layers.',
    status: 'Connected',
    lastSynchronization: '3 mins ago',
    endpointUrl: 'https://marquez.lineage.internal/api/v1/lineage',
    syncIntervalMinutes: 5,
    environment: 'Production',
    tlsEnabled: true,
  },
  {
    id: 'int-ml',
    name: 'ML Prediction Service',
    category: 'FastAPI Inference Runtime',
    description: 'Serves simulated XGBoost failure probabilities, Isolation Forest anomalies, and PSI drift.',
    status: 'Warning',
    lastSynchronization: '18 mins ago',
    endpointUrl: 'https://ml-inference.internal.datatrust/v1/predict',
    syncIntervalMinutes: 5,
    environment: 'Staging',
    tlsEnabled: true,
  },
];

export interface SettingsSnapshot {
  organization: OrganizationSettings;
  profile: EditableUserProfile;
  users: EnterpriseUser[];
  rbac: Record<PlatformRole, RoleModulePermission[]>;
  notificationPreferences: NotificationPreferenceItem[];
  thresholds: MonitoringThresholds;
  integrations: IntegrationConnectorConfig[];
}

class SettingsService {
  private organization: OrganizationSettings = { ...INITIAL_ORG_SETTINGS };
  private profile: EditableUserProfile = { ...INITIAL_EDITABLE_PROFILE };
  private users: EnterpriseUser[] = INITIAL_USERS.map((u) => ({ ...u }));
  private rbac: Record<PlatformRole, RoleModulePermission[]> = buildInitialRbac();
  private notificationPreferences: NotificationPreferenceItem[] =
    INITIAL_NOTIFICATION_PREFS.map((n) => ({ ...n }));
  private thresholds: MonitoringThresholds = { ...INITIAL_MONITORING_THRESHOLDS };
  private integrations: IntegrationConnectorConfig[] = INITIAL_INTEGRATIONS.map((i) => ({
    ...i,
  }));

  private snapshotSync(): SettingsSnapshot {
    return {
      organization: { ...this.organization },
      profile: { ...this.profile },
      users: this.users.map((u) => ({ ...u })),
      rbac: {
        Administrator: this.rbac.Administrator.map((r) => ({
          ...r,
          permissions: { ...r.permissions },
        })),
        'Data Engineer': this.rbac['Data Engineer'].map((r) => ({
          ...r,
          permissions: { ...r.permissions },
        })),
        'Platform Engineer': this.rbac['Platform Engineer'].map((r) => ({
          ...r,
          permissions: { ...r.permissions },
        })),
        'Data Analyst': this.rbac['Data Analyst'].map((r) => ({
          ...r,
          permissions: { ...r.permissions },
        })),
        Viewer: this.rbac.Viewer.map((r) => ({
          ...r,
          permissions: { ...r.permissions },
        })),
      },
      notificationPreferences: this.notificationPreferences.map((n) => ({ ...n })),
      thresholds: { ...this.thresholds },
      integrations: this.integrations.map((i) => ({ ...i })),
    };
  }

  getThresholdsSync(): MonitoringThresholds {
    return { ...this.thresholds };
  }

  async getSettingsSnapshot(): Promise<SettingsSnapshot> {
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async saveOrganizationSettings(
    next: OrganizationSettings
  ): Promise<SettingsSnapshot> {
    this.organization = { ...next };
    auditService.logEvent({
      user: this.profile.fullName,
      action: 'Organization settings updated',
      actionType: 'Config',
      module: 'Settings',
      resource: next.organizationId,
      description: `Updated workspace "${next.workspaceName}" defaults (${next.defaultEnvironment}, ${next.timezone}).`,
    });
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async saveUserProfile(next: EditableUserProfile): Promise<SettingsSnapshot> {
    const parts = next.fullName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : next.fullName.slice(0, 2).toUpperCase();
    this.profile = { ...next, initials };
    auditService.logEvent({
      user: this.profile.fullName,
      action: 'User profile updated',
      actionType: 'Update',
      module: 'Settings',
      resource: this.profile.email,
      description: `Updated profile details and department (${this.profile.department}).`,
    });
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async addUser(
    input: Omit<EnterpriseUser, 'id' | 'lastLogin' | 'initials'>
  ): Promise<SettingsSnapshot> {
    const parts = input.name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : input.name.slice(0, 2).toUpperCase();
    const user: EnterpriseUser = {
      ...input,
      id: `USR-${String(this.users.length + 1).padStart(3, '0')}`,
      lastLogin: 'Invited (Pending)',
      initials,
    };
    this.users = [user, ...this.users];
    auditService.logEvent({
      user: this.profile.fullName,
      action: 'User account created',
      actionType: 'Create',
      module: 'Settings',
      resource: user.email,
      description: `Created ${user.role} user "${user.name}" in ${user.department}.`,
      isSecurityEvent: true,
    });
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async updateUser(
    userId: string,
    patch: Partial<EnterpriseUser>
  ): Promise<SettingsSnapshot> {
    let targetName = userId;
    this.users = this.users.map((u) => {
      if (u.id === userId) {
        const nextName = patch.name ?? u.name;
        const parts = nextName.trim().split(/\s+/);
        const initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
            : nextName.slice(0, 2).toUpperCase();
        targetName = nextName;
        return { ...u, ...patch, initials };
      }
      return u;
    });
    auditService.logEvent({
      user: this.profile.fullName,
      action: 'User permissions / profile edited',
      actionType: 'Security',
      module: 'Settings',
      resource: targetName,
      description: `Updated account properties (${Object.keys(patch).join(', ')}) for ${targetName}.`,
      isSecurityEvent: true,
    });
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async deleteUser(userId: string): Promise<SettingsSnapshot> {
    const target = this.users.find((u) => u.id === userId);
    this.users = this.users.filter((u) => u.id !== userId);
    if (target) {
      auditService.logEvent({
        user: this.profile.fullName,
        action: 'User account deleted',
        actionType: 'Security',
        module: 'Settings',
        resource: target.email,
        description: `Removed user "${target.name}" (${target.role}) from workspace directory.`,
        isSecurityEvent: true,
      });
    }
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async saveRolePermissions(
    role: PlatformRole,
    updatedRows: RoleModulePermission[]
  ): Promise<SettingsSnapshot> {
    this.rbac[role] = updatedRows.map((r) => ({
      ...r,
      permissions: { ...r.permissions },
    }));
    const operationalCount = updatedRows.filter((r) =>
      (['create', 'edit', 'delete', 'approve', 'execute'] as PermissionAction[]).some(
        (k) => r.permissions[k]
      )
    ).length;
    auditService.logEvent({
      user: this.profile.fullName,
      action: 'RBAC permissions saved',
      actionType: 'Security',
      module: 'Settings',
      resource: `Role: ${role}`,
      description: `Saved RBAC matrix for ${role} (${operationalCount} modules with operational rights).`,
      isSecurityEvent: true,
    });
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async saveNotificationPreferences(
    prefs: NotificationPreferenceItem[]
  ): Promise<SettingsSnapshot> {
    this.notificationPreferences = prefs.map((p) => ({ ...p }));
    auditService.logEvent({
      user: this.profile.fullName,
      action: 'Notification preferences saved',
      actionType: 'Config',
      module: 'Settings',
      resource: 'Alert Routing Policy',
      description: `Updated email and in-app delivery preferences across ${prefs.length} alert categories.`,
    });
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async saveMonitoringThresholds(
    next: MonitoringThresholds
  ): Promise<SettingsSnapshot> {
    this.thresholds = { ...next };
    // Propagate CPU/Memory thresholds directly to Resource Monitoring Intelligence!
    await resourceMonitoringService.updateThresholds({
      warningPct: next.cpuWarningPct,
      criticalPct: next.cpuCriticalPct,
    });
    auditService.logEvent({
      user: this.profile.fullName,
      action: 'Monitoring thresholds updated',
      actionType: 'Config',
      module: 'Settings',
      resource: 'Resource & Quality Guardrails',
      description: `Saved CPU warn/crit (${next.cpuWarningPct}%/${next.cpuCriticalPct}%), Min Quality (${next.minDataQualityScore}%), Max Pipeline Duration (${next.maxPipelineDurationMin}m).`,
    });
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async updateIntegrationConfig(
    id: string,
    patch: Partial<IntegrationConnectorConfig>
  ): Promise<SettingsSnapshot> {
    let targetName = id;
    this.integrations = this.integrations.map((item) => {
      if (item.id === id) {
        targetName = item.name;
        return { ...item, ...patch, lastSynchronization: 'Just now (Simulated)' };
      }
      return item;
    });
    auditService.logEvent({
      user: this.profile.fullName,
      action: 'Integration configuration updated',
      actionType: 'Config',
      module: 'Settings',
      resource: targetName,
      description: `Updated simulated connector parameters for ${targetName}.`,
    });
    return simulateMockLatency(this.snapshotSync(), 60);
  }

  async testIntegrationConnection(id: string): Promise<{
    success: boolean;
    message: string;
    snapshot: SettingsSnapshot;
  }> {
    const target = this.integrations.find((i) => i.id === id);
    const name = target?.name ?? id;
    const isWarn = target?.endpointUrl.includes('invalid') ?? false;
    this.integrations = this.integrations.map((item) =>
      item.id === id
        ? {
            ...item,
            status: isWarn ? 'Warning' : 'Connected',
            lastSynchronization: 'Just now (Simulated)',
          }
        : item
    );
    auditService.logEvent({
      user: this.profile.fullName,
      action: 'Integration connection tested',
      actionType: 'Execute',
      module: 'Settings',
      resource: name,
      description: isWarn
        ? `Simulated probe returned warning for ${name}.`
        : `Simulated health probe succeeded for ${name} endpoint.`,
      status: isWarn ? 'Warning' : 'Success',
    });
    return simulateMockLatency(
      {
        success: !isWarn,
        message: isWarn
          ? `Simulated probe timed out for ${name}. Verify mock endpoint syntax.`
          : `Simulated handshake succeeded for ${name} (HTTP 200 OK · 38ms).`,
        snapshot: this.snapshotSync(),
      },
      220
    );
  }
}

export const settingsService = new SettingsService();
