export type OpsSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export type RCAStageStatus = 'Pending' | 'Running' | 'Completed' | 'Failed';

export type RCAFindingStatus = 'Pending Review' | 'Confirmed' | 'Rejected';

export type RCAIssueType =
  | 'Pipeline failure'
  | 'Resource bottleneck'
  | 'Data quality failure'
  | 'Schema drift event'
  | 'ML anomaly'
  | 'Predictive failure alert'
  | 'Manual dataset/pipeline';

export type RootCauseCategoryName =
  | 'Pipeline Execution Failure'
  | 'High CPU Utilization'
  | 'Memory Exhaustion'
  | 'Schema Drift'
  | 'Data Quality Failure'
  | 'Database Connection Issues'
  | 'Storage Bottlenecks'
  | 'Upstream Dependency Failure';

export interface RCAInvestigationKPIs {
  totalInvestigations: number;
  activeInvestigations: number;
  rootCausesIdentified: number;
  pendingInvestigation: number;
  highConfidenceFindings: number;
  avgInvestigationMinutes: number;
}

export interface RCATrendPoint {
  day: string;
  investigations: number;
  identified: number;
}

export interface RCACategoryBreakdownItem {
  category: RootCauseCategoryName;
  count: number;
  pct: number;
}

export interface RCAWorkflowStage {
  id: string;
  stepNumber: number;
  name: string;
  status: RCAStageStatus;
  durationSec?: number;
  summary: string;
  timestamp: string;
}

export interface RCAFinding {
  id: string;
  rank: number;
  title: string;
  category: RootCauseCategoryName;
  resourceOrAsset: string;
  observedMetric: string;
  expectedMetric: string;
  severity: OpsSeverity;
  confidencePct: number;
  status: RCAFindingStatus;
  explanation: string;
  supportingSignals: string[];
  contradictingSignals: string[];
  missingEvidence: string[];
  verificationSteps: string[];
}

export interface EvidenceCorrelationItem {
  id: string;
  timestamp: string;
  relativeTime: string;
  sourceModule:
    | 'Pipeline Observability'
    | 'Resource Intelligence'
    | 'Data Quality'
    | 'Schema Intelligence'
    | 'Data Lineage'
    | 'AI Intelligence'
    | 'Database Pool';
  signalName: string;
  observedMetric: string;
  expectedMetric: string;
  deviation: string;
  relevance: 'Primary' | 'Supporting' | 'Contextual';
  summary: string;
}

export interface InvestigationCase {
  id: string;
  name: string;
  incidentId: string;
  issueType: RCAIssueType;
  relatedPipeline: string;
  relatedDataset: string;
  relatedResource: string;
  description: string;
  timeRange: string;
  status: 'Running' | 'Completed' | 'Pending Review';
  createdAt: string;
  primaryRootCause: string;
  overallConfidencePct: number;
  affectedComponents: string[];
  downstreamImpact: string[];
  contributingFactors: string[];
  stages: RCAWorkflowStage[];
  findings: RCAFinding[];
  evidence: EvidenceCorrelationItem[];
  notes: string[];
}

export interface CreateInvestigationInput {
  name: string;
  issueType: RCAIssueType;
  relatedPipeline: string;
  relatedDataset: string;
  relatedResource: string;
  incidentReference: string;
  description: string;
  timeRange: string;
}

// ==========================================
// PART B — INCIDENT MANAGEMENT
// ==========================================

export type IncidentLifecycleStatus =
  | 'New'
  | 'Acknowledged'
  | 'Investigating'
  | 'Mitigating'
  | 'Resolved'
  | 'Closed';

export interface IncidentOverviewKPIs {
  totalIncidents: number;
  openIncidents: number;
  criticalIncidents: number;
  highPriority: number;
  investigating: number;
  resolved: number;
}

export interface IncidentSeverityTrendPoint {
  day: string;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface IncidentActivityEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
}

export interface IncidentComment {
  id: string;
  author: string;
  timestamp: string;
  text: string;
  kind: 'Comment' | 'Note';
}

export interface IncidentRecord {
  id: string;
  title: string;
  description: string;
  category:
    | 'Resource Failure'
    | 'Pipeline Performance'
    | 'Schema Intelligence'
    | 'Data Quality'
    | 'Infrastructure';
  severity: OpsSeverity;
  status: IncidentLifecycleStatus;
  relatedPipeline: string;
  relatedDataset: string;
  relatedResource: string;
  sourceSystem: string;
  downstreamConsumers: string[];
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  investigationId?: string;
  rootCauseSummary?: string;
  confidencePct?: number;
  originalAlert: string;
  predictiveSignal: string;
  evidenceSummary: {
    logs: string[];
    resourceMetrics: string[];
    qualityFailures: string[];
    schemaDriftEvents: string[];
    lineageDependencies: string[];
  };
  linkedIncidents: string[];
  timeline: IncidentActivityEntry[];
  comments: IncidentComment[];
}

// ==========================================
// PART C — RECOVERY & SELF-HEALING
// ==========================================

export type HealingActionStatus =
  | 'Suggested'
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected'
  | 'Executing'
  | 'Completed'
  | 'Failed';

export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | 'Expired';

export type RecoveryRiskLevel = 'Low' | 'Medium' | 'High';

export type RecoveryVerificationStatus =
  | 'Verified'
  | 'Partially Verified'
  | 'Verification Failed';

export interface RecoveryOverviewKPIs {
  totalRecoveryActions: number;
  successfulRecoveries: number;
  pendingApproval: number;
  failedRecoveries: number;
  successRatePct: number;
  avgRecoveryMinutes: number;
}

export interface RecoveryTrendPoint {
  day: string;
  successful: number;
  failed: number;
  pending: number;
}

export interface HealingRecommendation {
  id: string;
  actionName: string;
  incidentId: string;
  rootCause: string;
  expectedBenefit: string;
  riskLevel: RecoveryRiskLevel;
  estimatedRecoveryTime: string;
  requiresApproval: boolean;
  status: HealingActionStatus;
  parameters: Record<string, string>;
  expectedImpactSummary: string;
}

export type RecoveryCatalogCategory =
  | 'Pipeline Recovery'
  | 'Data Quality Recovery'
  | 'Schema Recovery'
  | 'Resource Optimization';

export interface RecoveryCatalogAction {
  id: string;
  name: string;
  category: RecoveryCatalogCategory;
  description: string;
  applicableIssueTypes: string[];
  riskLevel: RecoveryRiskLevel;
  requiresApproval: boolean;
  expectedResult: string;
  estimatedDuration: string;
  defaultParameters: Record<string, string>;
}

export interface ApprovalRequestItem {
  id: string;
  healingActionId: string;
  incidentId: string;
  recoveryAction: string;
  rootCause: string;
  expectedImpact: string;
  riskLevel: RecoveryRiskLevel;
  requestedBy: string;
  requestedAt: string;
  status: ApprovalStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface RecoveryExecutionStage {
  stepNumber: number;
  name: string;
  status: RCAStageStatus;
  timestamp: string;
  logLine: string;
}

export interface RecoveryBeforeAfterMetric {
  metric: string;
  beforeValue: string;
  afterValue: string;
  expectedTarget: string;
  improved: boolean;
}

export interface RecoveryVerificationRecord {
  id: string;
  executionId: string;
  incidentId: string;
  originalIssue: string;
  recoveryAction: string;
  expectedResult: string;
  observedResult: string;
  status: RecoveryVerificationStatus;
  verifiedAt: string;
  comparisons: RecoveryBeforeAfterMetric[];
}

export interface RecoveryHistoryEntry {
  id: string;
  incidentId: string;
  action: string;
  requestedBy: string;
  approvedBy: string;
  executionTime: string;
  durationFormatted: string;
  result: 'Recovery Successful' | 'Recovery Failed' | 'Verification Failed';
  verificationStatus: RecoveryVerificationStatus;
  logs: string[];
}

export interface RecoveryAuditLogEntry {
  id: string;
  timestamp: string;
  category:
    | 'Recommendation'
    | 'Approval Request'
    | 'Approval Decision'
    | 'Execution Simulation'
    | 'Verification'
    | 'Incident Lifecycle';
  actor: string;
  incidentId: string;
  message: string;
}
