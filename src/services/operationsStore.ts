import {
  BASE_INCIDENT_KPIS,
  INCIDENT_OWNERS,
  INCIDENT_TREND_7D,
  INITIAL_INCIDENTS,
} from '@/src/data/incidentMockData';
import {
  BASE_RECOVERY_KPIS,
  INITIAL_APPROVAL_REQUESTS,
  INITIAL_HEALING_RECOMMENDATIONS,
  INITIAL_RECOVERY_AUDIT_LOG,
  INITIAL_RECOVERY_HISTORY,
  INITIAL_VERIFICATION_RECORDS,
  RECOVERY_ACTION_CATALOG,
  RECOVERY_TREND_7D,
} from '@/src/data/recoveryMockData';
import {
  BASE_RCA_KPIS,
  INITIAL_INVESTIGATIONS,
  RCA_CATEGORY_SUMMARY,
  RCA_TREND_7D,
} from '@/src/data/rootCauseMockData';
import type {
  ApprovalRequestItem,
  HealingRecommendation,
  IncidentOverviewKPIs,
  IncidentRecord,
  IncidentSeverityTrendPoint,
  InvestigationCase,
  RCACategoryBreakdownItem,
  RCAInvestigationKPIs,
  RCATrendPoint,
  RecoveryAuditLogEntry,
  RecoveryCatalogAction,
  RecoveryHistoryEntry,
  RecoveryOverviewKPIs,
  RecoveryTrendPoint,
  RecoveryVerificationRecord,
} from '@/src/types';

export interface OperationsState {
  rcaKpis: RCAInvestigationKPIs;
  rcaTrend7d: RCATrendPoint[];
  rcaCategorySummary: RCACategoryBreakdownItem[];
  investigations: InvestigationCase[];

  incidentKpis: IncidentOverviewKPIs;
  incidentTrend7d: IncidentSeverityTrendPoint[];
  incidentOwners: string[];
  incidents: IncidentRecord[];

  recoveryKpis: RecoveryOverviewKPIs;
  recoveryTrend7d: RecoveryTrendPoint[];
  healingRecommendations: HealingRecommendation[];
  recoveryCatalog: RecoveryCatalogAction[];
  approvalRequests: ApprovalRequestItem[];
  verificationRecords: RecoveryVerificationRecord[];
  recoveryHistory: RecoveryHistoryEntry[];
  auditLog: RecoveryAuditLogEntry[];
}

function nowTimeLabel(): string {
  const d = new Date();
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(
    d.getUTCMinutes()
  ).padStart(2, '0')} UTC`;
}

function nowFullTimestamp(): string {
  const d = new Date();
  return `${d.toISOString().slice(0, 10)} ${nowTimeLabel()}`;
}

class OperationsStore {
  private state: OperationsState = {
    rcaKpis: { ...BASE_RCA_KPIS },
    rcaTrend7d: [...RCA_TREND_7D],
    rcaCategorySummary: [...RCA_CATEGORY_SUMMARY],
    investigations: INITIAL_INVESTIGATIONS.map((inv) => ({
      ...inv,
      stages: inv.stages.map((s) => ({ ...s })),
      findings: inv.findings.map((f) => ({
        ...f,
        supportingSignals: [...f.supportingSignals],
        contradictingSignals: [...f.contradictingSignals],
        missingEvidence: [...f.missingEvidence],
        verificationSteps: [...f.verificationSteps],
      })),
      evidence: inv.evidence.map((e) => ({ ...e })),
      notes: [...inv.notes],
    })),

    incidentKpis: { ...BASE_INCIDENT_KPIS },
    incidentTrend7d: [...INCIDENT_TREND_7D],
    incidentOwners: [...INCIDENT_OWNERS],
    incidents: INITIAL_INCIDENTS.map((inc) => ({
      ...inc,
      timeline: [...inc.timeline],
      comments: [...inc.comments],
      linkedIncidents: [...inc.linkedIncidents],
    })),

    recoveryKpis: { ...BASE_RECOVERY_KPIS },
    recoveryTrend7d: [...RECOVERY_TREND_7D],
    healingRecommendations: INITIAL_HEALING_RECOMMENDATIONS.map((h) => ({
      ...h,
      parameters: { ...h.parameters },
    })),
    recoveryCatalog: [...RECOVERY_ACTION_CATALOG],
    approvalRequests: INITIAL_APPROVAL_REQUESTS.map((a) => ({ ...a })),
    verificationRecords: INITIAL_VERIFICATION_RECORDS.map((v) => ({
      ...v,
      comparisons: v.comparisons.map((c) => ({ ...c })),
    })),
    recoveryHistory: INITIAL_RECOVERY_HISTORY.map((h) => ({
      ...h,
      logs: [...h.logs],
    })),
    auditLog: INITIAL_RECOVERY_AUDIT_LOG.map((l) => ({ ...l })),
  };

  private listeners = new Set<() => void>();

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    this.recomputeKpis();
    for (const listener of this.listeners) {
      listener();
    }
  }

  private recomputeKpis(): void {
    const newInvestigationsDelta = Math.max(
      0,
      this.state.investigations.length - INITIAL_INVESTIGATIONS.length
    );
    const activeInv = this.state.investigations.filter(
      (i) => i.status === 'Running'
    ).length;
    const pendingInv = this.state.investigations.filter(
      (i) => i.status === 'Pending Review'
    ).length;
    const completedInvDelta = this.state.investigations.filter(
      (i) => i.status === 'Completed'
    ).length;

    this.state.rcaKpis = {
      ...BASE_RCA_KPIS,
      totalInvestigations: BASE_RCA_KPIS.totalInvestigations + newInvestigationsDelta,
      activeInvestigations:
        BASE_RCA_KPIS.activeInvestigations + activeInv,
      pendingInvestigation: Math.max(0, BASE_RCA_KPIS.pendingInvestigation - 1 + pendingInv),
      rootCausesIdentified:
        BASE_RCA_KPIS.rootCausesIdentified + Math.max(0, completedInvDelta - 2),
    };

    const resolvedDelta =
      this.state.incidents.filter(
        (i) => i.status === 'Resolved' || i.status === 'Closed'
      ).length - 1;
    const openDelta =
      this.state.incidents.filter(
        (i) => i.status !== 'Resolved' && i.status !== 'Closed'
      ).length - 4;
    const investigatingDelta =
      this.state.incidents.filter((i) => i.status === 'Investigating').length - 2;

    this.state.incidentKpis = {
      ...BASE_INCIDENT_KPIS,
      totalIncidents:
        BASE_INCIDENT_KPIS.totalIncidents +
        Math.max(0, this.state.incidents.length - INITIAL_INCIDENTS.length),
      openIncidents: Math.max(0, BASE_INCIDENT_KPIS.openIncidents + openDelta),
      resolved: Math.max(0, BASE_INCIDENT_KPIS.resolved + resolvedDelta),
      investigating: Math.max(0, BASE_INCIDENT_KPIS.investigating + investigatingDelta),
    };

    const pendingAprCount = this.state.approvalRequests.filter(
      (a) => a.status === 'Pending'
    ).length;
    const newSuccess =
      this.state.recoveryHistory.filter((h) => h.result === 'Recovery Successful')
        .length - 2;
    const newFailed =
      this.state.recoveryHistory.filter((h) => h.result !== 'Recovery Successful')
        .length - 1;

    const totalActions =
      BASE_RECOVERY_KPIS.totalRecoveryActions + Math.max(0, newSuccess + newFailed);
    const successful = BASE_RECOVERY_KPIS.successfulRecoveries + Math.max(0, newSuccess);
    const failed = BASE_RECOVERY_KPIS.failedRecoveries + Math.max(0, newFailed);

    this.state.recoveryKpis = {
      totalRecoveryActions: totalActions,
      successfulRecoveries: successful,
      pendingApproval: Math.max(0, pendingAprCount + 2),
      failedRecoveries: failed,
      successRatePct:
        Math.round((successful / Math.max(1, totalActions)) * 10000) / 100,
      avgRecoveryMinutes: BASE_RECOVERY_KPIS.avgRecoveryMinutes,
    };
  }

  getState(): OperationsState {
    return this.state;
  }

  updateState(mutator: (draft: OperationsState) => void): OperationsState {
    mutator(this.state);
    this.emit();
    return this.state;
  }

  appendIncidentTimeline(
    incidentId: string,
    actor: string,
    action: string,
    detail: string
  ): void {
    const inc = this.state.incidents.find((i) => i.id === incidentId);
    if (!inc) return;
    const time = nowTimeLabel();
    inc.updatedAt = nowFullTimestamp();
    inc.timeline.unshift({
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: time,
      actor,
      action,
      detail,
    });
  }

  appendAuditLog(
    category: RecoveryAuditLogEntry['category'],
    actor: string,
    incidentId: string,
    message: string
  ): void {
    this.state.auditLog.unshift({
      id: `AUD-${910 + this.state.auditLog.length}`,
      timestamp: nowTimeLabel(),
      category,
      actor,
      incidentId,
      message,
    });
  }

  getTimestampLabel(): string {
    return nowFullTimestamp();
  }

  getTimeShortLabel(): string {
    return nowTimeLabel();
  }

  resetToInitialState(): void {
    this.state = {
      rcaKpis: { ...BASE_RCA_KPIS },
      rcaTrend7d: [...RCA_TREND_7D],
      rcaCategorySummary: [...RCA_CATEGORY_SUMMARY],
      investigations: INITIAL_INVESTIGATIONS.map((inv) => ({
        ...inv,
        stages: inv.stages.map((s) => ({ ...s })),
        findings: inv.findings.map((f) => ({
          ...f,
          supportingSignals: [...f.supportingSignals],
          contradictingSignals: [...f.contradictingSignals],
          missingEvidence: [...f.missingEvidence],
          verificationSteps: [...f.verificationSteps],
        })),
        evidence: inv.evidence.map((e) => ({ ...e })),
        notes: [...inv.notes],
      })),
      incidentKpis: { ...BASE_INCIDENT_KPIS },
      incidentTrend7d: [...INCIDENT_TREND_7D],
      incidentOwners: [...INCIDENT_OWNERS],
      incidents: INITIAL_INCIDENTS.map((inc) => ({
        ...inc,
        timeline: [...inc.timeline],
        comments: [...inc.comments],
        linkedIncidents: [...inc.linkedIncidents],
      })),
      recoveryKpis: { ...BASE_RECOVERY_KPIS },
      recoveryTrend7d: [...RECOVERY_TREND_7D],
      healingRecommendations: INITIAL_HEALING_RECOMMENDATIONS.map((h) => ({
        ...h,
        parameters: { ...h.parameters },
      })),
      recoveryCatalog: [...RECOVERY_ACTION_CATALOG],
      approvalRequests: INITIAL_APPROVAL_REQUESTS.map((a) => ({ ...a })),
      verificationRecords: INITIAL_VERIFICATION_RECORDS.map((v) => ({
        ...v,
        comparisons: v.comparisons.map((c) => ({ ...c })),
      })),
      recoveryHistory: INITIAL_RECOVERY_HISTORY.map((h) => ({
        ...h,
        logs: [...h.logs],
      })),
      auditLog: INITIAL_RECOVERY_AUDIT_LOG.map((l) => ({ ...l })),
    };
    this.emit();
  }
}

export const operationsStore = new OperationsStore();
