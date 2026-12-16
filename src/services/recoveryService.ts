import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { notificationService } from './notificationService';
import { operationsStore } from './operationsStore';
import type {
  ApprovalRequestItem,
  HealingRecommendation,
  RecoveryAuditLogEntry,
  RecoveryCatalogAction,
  RecoveryHistoryEntry,
  RecoveryOverviewKPIs,
  RecoveryTrendPoint,
  RecoveryVerificationRecord,
} from '@/src/types';

export interface RecoverySnapshot {
  kpis: RecoveryOverviewKPIs;
  trend7d: RecoveryTrendPoint[];
  recommendations: HealingRecommendation[];
  catalog: RecoveryCatalogAction[];
  approvals: ApprovalRequestItem[];
  verifications: RecoveryVerificationRecord[];
  history: RecoveryHistoryEntry[];
  auditLog: RecoveryAuditLogEntry[];
}

/**
 * Recovery & Self-Healing simulation service prepared for future Python FastAPI & orchestration agents.
 * Executes strictly simulated mock state transitions without modifying real infrastructure or databases.
 */
class RecoveryService {
  async getRecoveryActions(): Promise<RecoverySnapshot> {
    const st = operationsStore.getState();
    return simulateMockLatency(
      {
        kpis: { ...st.recoveryKpis },
        trend7d: [...st.recoveryTrend7d],
        recommendations: st.healingRecommendations.map((r) => ({ ...r })),
        catalog: [...st.recoveryCatalog],
        approvals: st.approvalRequests.map((a) => ({ ...a })),
        verifications: st.verificationRecords.map((v) => ({ ...v })),
        history: st.recoveryHistory.map((h) => ({ ...h })),
        auditLog: [...st.auditLog],
      },
      70
    );
  }

  async getRecoveryHistory(): Promise<RecoveryHistoryEntry[]> {
    const snap = await this.getRecoveryActions();
    return snap.history;
  }

  async createHealingPlan(
    catalogActionId: string,
    incidentId: string
  ): Promise<RecoverySnapshot> {
    operationsStore.updateState((draft) => {
      const cat = draft.recoveryCatalog.find((c) => c.id === catalogActionId);
      const inc = draft.incidents.find((i) => i.id === incidentId);
      if (!cat || !inc) return;

      const nextHealId = `HEAL-${210 + draft.healingRecommendations.length}`;
      const newRec: HealingRecommendation = {
        id: nextHealId,
        actionName: cat.name,
        incidentId: inc.id,
        rootCause: inc.rootCauseSummary ?? inc.title,
        expectedBenefit: cat.expectedResult,
        riskLevel: cat.riskLevel,
        estimatedRecoveryTime: cat.estimatedDuration,
        requiresApproval: cat.requiresApproval,
        status: cat.requiresApproval ? 'Pending Approval' : 'Approved',
        parameters: { ...cat.defaultParameters, targetPipeline: inc.relatedPipeline },
        expectedImpactSummary: cat.description,
      };
      draft.healingRecommendations.unshift(newRec);

      if (cat.requiresApproval) {
        const aprId = `APR-${410 + draft.approvalRequests.length}`;
        draft.approvalRequests.unshift({
          id: aprId,
          healingActionId: nextHealId,
          incidentId: inc.id,
          recoveryAction: `${cat.name} (${inc.relatedPipeline})`,
          rootCause: newRec.rootCause,
          expectedImpact: cat.expectedResult,
          riskLevel: cat.riskLevel,
          requestedBy: 'Platform Operator',
          requestedAt: operationsStore.getTimestampLabel(),
          status: 'Pending',
        });
        operationsStore.appendAuditLog(
          'Approval Request',
          'Platform Operator',
          inc.id,
          `Created approval request ${aprId} for catalog action "${cat.name}".`
        );
      } else {
        operationsStore.appendAuditLog(
          'Recommendation',
          'Platform Operator',
          inc.id,
          `Added low-risk catalog action "${cat.name}" to healing plan (${nextHealId}).`
        );
      }
    });
    return this.getRecoveryActions();
  }

  async updateHealingParameters(
    healingId: string,
    parameters: Record<string, string>
  ): Promise<RecoverySnapshot> {
    operationsStore.updateState((draft) => {
      const rec = draft.healingRecommendations.find((r) => r.id === healingId);
      if (!rec) return;
      rec.parameters = { ...parameters };
      operationsStore.appendAuditLog(
        'Recommendation',
        'Platform Engineer',
        rec.incidentId,
        `Updated parameters for ${rec.actionName} (${healingId}).`
      );
    });
    return this.getRecoveryActions();
  }

  async createApprovalRequest(healingId: string): Promise<RecoverySnapshot> {
    operationsStore.updateState((draft) => {
      const rec = draft.healingRecommendations.find((r) => r.id === healingId);
      if (!rec) return;
      rec.status = 'Pending Approval';
      const existing = draft.approvalRequests.find(
        (a) => a.healingActionId === healingId && a.status === 'Pending'
      );
      if (!existing) {
        const aprId = `APR-${410 + draft.approvalRequests.length}`;
        draft.approvalRequests.unshift({
          id: aprId,
          healingActionId: rec.id,
          incidentId: rec.incidentId,
          recoveryAction: rec.actionName,
          rootCause: rec.rootCause,
          expectedImpact: rec.expectedBenefit,
          riskLevel: rec.riskLevel,
          requestedBy: 'Healing Planner (Simulated)',
          requestedAt: operationsStore.getTimestampLabel(),
          status: 'Pending',
        });
        operationsStore.appendIncidentTimeline(
          rec.incidentId,
          'Healing Planner',
          'Approval Requested',
          `Submitted ${aprId} for "${rec.actionName}".`
        );
        operationsStore.appendAuditLog(
          'Approval Request',
          'Healing Planner',
          rec.incidentId,
          `Requested human approval (${aprId}) for "${rec.actionName}".`
        );
        auditService.logEvent({
          user: 'Platform Operator',
          action: 'Recovery approval requested',
          actionType: 'Create',
          module: 'Recovery & Self-Healing',
          resource: `${aprId} / ${rec.incidentId}`,
          description: `Requested human approval for "${rec.actionName}".`,
        });
        notificationService.pushNotification({
          title: `Recovery approval required (${aprId})`,
          message: `Action "${rec.actionName}" for ${rec.incidentId} awaits operator sign-off.`,
          severity: 'warning',
          category: 'Recovery & Self-Healing',
          targetPath: `/recovery?incident=${rec.incidentId}`,
        });
      }
    });
    return this.getRecoveryActions();
  }

  async approveRecoveryAction(
    approvalId: string,
    reviewer = 'Elena Rostova (Lead Data Eng)'
  ): Promise<RecoverySnapshot> {
    operationsStore.updateState((draft) => {
      const apr = draft.approvalRequests.find((a) => a.id === approvalId);
      if (!apr) return;
      apr.status = 'Approved';
      apr.reviewedBy = reviewer;
      apr.reviewedAt = operationsStore.getTimestampLabel();

      const rec = draft.healingRecommendations.find(
        (r) => r.id === apr.healingActionId
      );
      if (rec) {
        rec.status = 'Approved';
      }

      operationsStore.appendIncidentTimeline(
        apr.incidentId,
        reviewer,
        `Approved ${apr.id}`,
        `Approved recovery action: ${apr.recoveryAction}.`
      );
      operationsStore.appendAuditLog(
        'Approval Decision',
        reviewer,
        apr.incidentId,
        `Approved ${apr.id}: ${apr.recoveryAction}.`
      );
      auditService.logEvent({
        user: reviewer,
        action: 'Recovery action approved',
        actionType: 'Approve',
        module: 'Recovery & Self-Healing',
        resource: `${apr.id} / ${apr.incidentId}`,
        description: `Approved recovery action "${apr.recoveryAction}".`,
      });
    });
    return this.getRecoveryActions();
  }

  async rejectRecoveryAction(
    approvalId: string,
    reason: string,
    reviewer = 'Elena Rostova (Lead Data Eng)'
  ): Promise<RecoverySnapshot> {
    operationsStore.updateState((draft) => {
      const apr = draft.approvalRequests.find((a) => a.id === approvalId);
      if (!apr) return;
      apr.status = 'Rejected';
      apr.reviewedBy = reviewer;
      apr.reviewedAt = operationsStore.getTimestampLabel();
      apr.rejectionReason = reason.trim() || 'Rejected by operator review.';

      const rec = draft.healingRecommendations.find(
        (r) => r.id === apr.healingActionId
      );
      if (rec) {
        rec.status = 'Rejected';
      }

      operationsStore.appendIncidentTimeline(
        apr.incidentId,
        reviewer,
        `Rejected ${apr.id}`,
        `Rejected "${apr.recoveryAction}": ${apr.rejectionReason}`
      );
      operationsStore.appendAuditLog(
        'Approval Decision',
        reviewer,
        apr.incidentId,
        `Rejected ${apr.id}: ${apr.rejectionReason}`
      );
      auditService.logEvent({
        user: reviewer,
        action: 'Recovery action rejected',
        actionType: 'Reject',
        module: 'Recovery & Self-Healing',
        resource: `${apr.id} / ${apr.incidentId}`,
        description: `Rejected "${apr.recoveryAction}": ${apr.rejectionReason}`,
        status: 'Warning',
      });
    });
    return this.getRecoveryActions();
  }

  async executeRecoverySimulation(
    healingId: string,
    simulateFailureMode: 'success' | 'verification_failed' = 'success'
  ): Promise<{
    historyEntry: RecoveryHistoryEntry;
    verification: RecoveryVerificationRecord;
    snapshot: RecoverySnapshot;
  }> {
    const st = operationsStore.getState();
    const rec = st.healingRecommendations.find((r) => r.id === healingId);
    if (!rec) {
      throw new Error('Recovery action not found.');
    }
    if (rec.requiresApproval && rec.status !== 'Approved') {
      throw new Error(
        'Human approval is required before running simulated recovery execution.'
      );
    }

    const recId = `REC-${702 + st.recoveryHistory.length}`;
    const verId = `VER-${302 + st.verificationRecords.length}`;
    const timeStr = operationsStore.getTimestampLabel();
    const isSuccess = simulateFailureMode === 'success';

    const logs = [
      `[${operationsStore.getTimeShortLabel()}] Stage 1: Recovery Request Validated (${rec.id})`,
      `[${operationsStore.getTimeShortLabel()}] Stage 2: Action Configuration Checked (${JSON.stringify(rec.parameters)})`,
      `[${operationsStore.getTimeShortLabel()}] Stage 3: Simulated Recovery Action Started — ${rec.actionName}`,
      `[${operationsStore.getTimeShortLabel()}] Stage 4: Simulated Recovery Action Completed`,
      `[${operationsStore.getTimeShortLabel()}] Stage 5: Simulated Pipeline Retry Triggered (${rec.incidentId})`,
      `[${operationsStore.getTimeShortLabel()}] Stage 6: Dataset Quality & Schema Parity Checked`,
      `[${operationsStore.getTimeShortLabel()}] Stage 7: Recovery Verification Completed -> ${isSuccess ? 'Verified' : 'Verification Failed'}`,
    ];

    const historyEntry: RecoveryHistoryEntry = {
      id: recId,
      incidentId: rec.incidentId,
      action: rec.actionName,
      requestedBy: 'Platform Operator',
      approvedBy:
        st.approvalRequests.find((a) => a.healingActionId === rec.id)?.reviewedBy ??
        'Policy Auto-Check',
      executionTime: timeStr,
      durationFormatted: rec.estimatedRecoveryTime,
      result: isSuccess ? 'Recovery Successful' : 'Verification Failed',
      verificationStatus: isSuccess ? 'Verified' : 'Verification Failed',
      logs,
    };

    const isInc1024 = rec.incidentId === 'INC-1024';
    const verification: RecoveryVerificationRecord = {
      id: verId,
      executionId: recId,
      incidentId: rec.incidentId,
      originalIssue: isInc1024
        ? 'Memory utilization reached 88% and execution time hit 12 minutes'
        : rec.rootCause,
      recoveryAction: rec.actionName,
      expectedResult: isInc1024
        ? 'Memory <= 70%, execution <= 6 minutes, dataset quality >= 95%'
        : rec.expectedBenefit,
      observedResult: isSuccess
        ? isInc1024
          ? 'Memory dropped to 64%, pipeline finished in 5 minutes, quality score 96%'
          : 'Simulated pipeline succeeded and downstream SLA checks passed'
        : 'Simulated observed memory remained elevated (82%); verification did not pass',
      status: isSuccess ? 'Verified' : 'Verification Failed',
      verifiedAt: timeStr,
      comparisons: isInc1024
        ? [
            {
              metric: 'Memory Utilization',
              beforeValue: '88%',
              afterValue: isSuccess ? '64%' : '82%',
              expectedTarget: '<= 70%',
              improved: isSuccess,
            },
            {
              metric: 'Pipeline Execution Time',
              beforeValue: '12 minutes',
              afterValue: isSuccess ? '5 minutes' : '10 minutes',
              expectedTarget: '<= 6 minutes',
              improved: isSuccess,
            },
            {
              metric: 'Pipeline Status',
              beforeValue: 'Failed',
              afterValue: isSuccess ? 'Successful' : 'Warning',
              expectedTarget: 'Successful',
              improved: isSuccess,
            },
            {
              metric: 'Dataset Quality Score',
              beforeValue: '91%',
              afterValue: isSuccess ? '96%' : '92%',
              expectedTarget: '>= 95%',
              improved: isSuccess,
            },
          ]
        : [
            {
              metric: 'Pipeline Health',
              beforeValue: 'Failed / Delayed',
              afterValue: isSuccess ? 'Successful' : 'Degraded',
              expectedTarget: 'Successful',
              improved: isSuccess,
            },
            {
              metric: 'Quality Score',
              beforeValue: '88%',
              afterValue: isSuccess ? '96%' : '89%',
              expectedTarget: '>= 95%',
              improved: isSuccess,
            },
          ],
    };

    operationsStore.updateState((draft) => {
      const targetRec = draft.healingRecommendations.find((r) => r.id === healingId);
      if (targetRec) {
        targetRec.status = isSuccess ? 'Completed' : 'Failed';
      }
      draft.recoveryHistory.unshift(historyEntry);
      draft.verificationRecords.unshift(verification);

      const inc = draft.incidents.find((i) => i.id === rec.incidentId);
      if (inc && isSuccess && inc.status !== 'Resolved' && inc.status !== 'Closed') {
        inc.status = 'Mitigating';
      }

      operationsStore.appendIncidentTimeline(
        rec.incidentId,
        'Recovery Simulator',
        `Simulated Execution (${historyEntry.result})`,
        `${recId}: ${rec.actionName} completed (${verification.status}).`
      );
      operationsStore.appendAuditLog(
        'Execution Simulation',
        'Platform Operator',
        rec.incidentId,
        `${recId} executed "${rec.actionName}" -> ${historyEntry.result}.`
      );
      operationsStore.appendAuditLog(
        'Verification',
        'Verification Engine (Simulated)',
        rec.incidentId,
        `${verId} verification completed with status: ${verification.status}.`
      );
      auditService.logEvent({
        user: 'Platform Operator',
        action: isSuccess ? 'Recovery execution completed' : 'Recovery verification failed',
        actionType: 'Execute',
        module: 'Recovery & Self-Healing',
        resource: `${recId} / ${rec.incidentId}`,
        description: `Simulated "${rec.actionName}" -> ${verification.observedResult}`,
        status: isSuccess ? 'Success' : 'Failed',
      });
      notificationService.pushNotification({
        title: isSuccess
          ? `Recovery completed successfully (${rec.incidentId})`
          : `Recovery verification failed (${rec.incidentId})`,
        message: verification.observedResult,
        severity: isSuccess ? 'success' : 'critical',
        category: 'Recovery & Self-Healing',
        targetPath: `/recovery?incident=${rec.incidentId}`,
      });
    });

    const snapshot = await this.getRecoveryActions();
    return { historyEntry, verification, snapshot };
  }

  async verifyRecovery(verificationId: string): Promise<RecoveryVerificationRecord | undefined> {
    const st = operationsStore.getState();
    return simulateMockLatency(
      st.verificationRecords.find((v) => v.id === verificationId),
      40
    );
  }
}

export const recoveryService = new RecoveryService();
