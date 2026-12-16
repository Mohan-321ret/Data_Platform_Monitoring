export type PlatformRole =
  | 'Administrator'
  | 'Data Engineer'
  | 'Platform Engineer'
  | 'Data Analyst'
  | 'Viewer';

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'approve'
  | 'execute';

export type PlatformEnvironment = 'Production' | 'Staging' | 'Development';

export interface OrganizationSettings {
  organizationName: string;
  workspaceName: string;
  organizationId: string;
  industry: string;
  timezone: string;
  dateFormat: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY';
  defaultEnvironment: PlatformEnvironment;
  workspaceDescription: string;
}

export interface EditableUserProfile {
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  assignedRole: PlatformRole;
  lastLogin: string;
  avatarUrl: string;
  initials: string;
  location: string;
  timezone: string;
}

export interface EnterpriseUser {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  department: string;
  role: PlatformRole;
  status: 'Active' | 'Inactive';
  lastLogin: string;
  initials: string;
}

export interface RoleModulePermission {
  moduleName: string;
  route: string;
  permissions: Record<PermissionAction, boolean>;
}

export interface NotificationPreferenceItem {
  id: string;
  key:
    | 'pipeline_failure'
    | 'data_quality'
    | 'schema_drift'
    | 'resource_threshold'
    | 'ml_prediction'
    | 'incident'
    | 'recovery_approval';
  label: string;
  description: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
}

export interface MonitoringThresholds {
  cpuWarningPct: number;
  cpuCriticalPct: number;
  memoryWarningPct: number;
  memoryCriticalPct: number;
  diskWarningPct: number;
  diskCriticalPct: number;
  networkWarningMbps: number;
  networkCriticalMbps: number;
  minDataQualityScore: number;
  maxMissingRecordPct: number;
  maxDuplicateRecordPct: number;
  dataFreshnessLimitMin: number;
  maxPipelineDurationMin: number;
  pipelineRetryCount: number;
  failureNotificationThreshold: number;
}

export type IntegrationStatus = 'Connected' | 'Configured' | 'Warning';

export interface IntegrationConnectorConfig {
  id: string;
  name: string;
  category: string;
  description: string;
  status: IntegrationStatus;
  lastSynchronization: string;
  endpointUrl: string;
  syncIntervalMinutes: number;
  environment: PlatformEnvironment;
  tlsEnabled: boolean;
}

export type AuditEventStatus = 'Success' | 'Failed' | 'Warning';

export type AuditActionType =
  | 'Create'
  | 'Update'
  | 'Execute'
  | 'Approve'
  | 'Reject'
  | 'Detect'
  | 'Resolve'
  | 'Security'
  | 'Config';

export interface AuditEventRecord {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  actionType: AuditActionType;
  module: string;
  resource: string;
  description: string;
  status: AuditEventStatus;
  ipAddress: string;
  isSecurityEvent?: boolean;
}

export interface AuditOverviewKPIs {
  totalActivities: number;
  successfulActivities: number;
  failedActivities: number;
  securityEvents: number;
  usersActiveToday: number;
}

export type ReportCategoryId =
  | 'enterprise_trust'
  | 'data_quality'
  | 'pipeline_performance'
  | 'resource_utilization'
  | 'ml_prediction'
  | 'incident_recovery'
  | 'lineage_impact'
  | 'resource_optimization';

export type ReportFormat = 'CSV' | 'PDF';

export interface ReportTemplate {
  id: ReportCategoryId;
  name: string;
  category: string;
  description: string;
  lastGeneratedDate: string;
}

export interface ReportGenerationParams {
  categoryId: ReportCategoryId;
  dateRange: 'Last 24 hours' | 'Last 7 days' | 'Last 30 days' | 'Quarter to date';
  dataset: string;
  pipeline: string;
  environment: PlatformEnvironment;
  format: ReportFormat;
}

export interface GeneratedReportPreview {
  id: string;
  title: string;
  category: string;
  generatedAt: string;
  params: ReportGenerationParams;
  summaryPoints: string[];
  kpis: Array<{ label: string; value: string; note: string }>;
  chartTitle: string;
  chartData: Array<{ label: string; primary: number; secondary?: number }>;
  tableHeaders: string[];
  tableRows: string[][];
}

export interface ScheduledReportRun {
  id: string;
  runAt: string;
  status: 'Completed' | 'Simulated';
  format: ReportFormat;
  recipientsCount: number;
}

export interface ScheduledReport {
  id: string;
  name: string;
  categoryId: ReportCategoryId;
  frequency: 'Daily' | 'Weekly' | 'Monthly';
  recipients: string[];
  enabled: boolean;
  format: ReportFormat;
  lastRunAt: string;
  nextRunAt: string;
  historyRuns: ScheduledReportRun[];
}

export type OptimizationResourceType =
  | 'Memory'
  | 'Pipeline'
  | 'Database'
  | 'Storage'
  | 'Compute';

export type OptimizationSeverity = 'High' | 'Medium' | 'Low';

export type OptimizationStatus =
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected'
  | 'Executed';

export interface OptimizationComment {
  id: string;
  author: string;
  timestamp: string;
  text: string;
}

export interface OptimizationRecommendation {
  id: string;
  targetName: string;
  resourceType: OptimizationResourceType;
  severity: OptimizationSeverity;
  issue: string;
  recommendation: string;
  currentConfig: string;
  recommendedConfig: string;
  expectedImprovementLabel: string;
  estimatedSavingsLabel: string;
  requiresApproval: boolean;
  status: OptimizationStatus;
  beforeMetrics: Array<{ label: string; value: string }>;
  afterMetrics: Array<{ label: string; value: string }>;
  comments: OptimizationComment[];
}

export interface OptimizationExecutionRecord {
  id: string;
  recommendationId: string;
  targetName: string;
  resourceType: OptimizationResourceType;
  executedAt: string;
  approvedBy: string;
  status: 'Simulated Success';
  beforeSummary: string;
  afterSummary: string;
}

export type GlobalSearchCategory =
  | 'Data Sources'
  | 'Datasets'
  | 'Pipelines'
  | 'Quality Rules'
  | 'Incidents'
  | 'Recovery Actions'
  | 'Predictions'
  | 'Reports'
  | 'Audit Logs'
  | 'Navigation';

export interface GlobalSearchResultItem {
  id: string;
  category: GlobalSearchCategory;
  title: string;
  subtitle: string;
  statusLabel?: string;
  statusVariant?: 'healthy' | 'warning' | 'critical' | 'info' | 'neutral';
  path: string;
}

export interface DemoStepDefinition {
  step: number;
  title: string;
  module: string;
  summary: string;
  highlights: string[];
  targetPath: string;
}

export interface DemoScenarioState {
  isActive: boolean;
  isRunning: boolean;
  isPaused: boolean;
  currentStep: number; // 0 = idle, 1..12 = steps
  humanDecision: 'pending' | 'approved' | 'rejected';
  completedSteps: number[];
  eventFeed: Array<{
    step: number;
    timestamp: string;
    module: string;
    message: string;
  }>;
}
