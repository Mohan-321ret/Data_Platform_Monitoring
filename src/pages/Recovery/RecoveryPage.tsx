import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { LoadingState, PageHeader } from '@/src/components/common';
import { ApprovalQueue } from '@/src/components/recovery/ApprovalQueue';
import { HealingPlanner } from '@/src/components/recovery/HealingPlanner';
import { OperationalWorkflow } from '@/src/components/recovery/OperationalWorkflow';
import { RecoveryActionCatalog } from '@/src/components/recovery/RecoveryActionCatalog';
import { RecoveryExecution } from '@/src/components/recovery/RecoveryExecution';
import { RecoveryHistory } from '@/src/components/recovery/RecoveryHistory';
import { RecoveryOverview } from '@/src/components/recovery/RecoveryOverview';
import { RecoveryVerification } from '@/src/components/recovery/RecoveryVerification';
import { UnifiedCommandView } from '@/src/components/recovery/UnifiedCommandView';
import { Button } from '@/src/components/ui/button';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import {
  incidentService,
  type IncidentSnapshot,
} from '@/src/services/incidentService';
import {
  recoveryService,
  type RecoverySnapshot,
} from '@/src/services/recoveryService';
import {
  rootCauseService,
  type RCASnapshot,
} from '@/src/services/rootCauseService';
import type { HealingRecommendation, RecoveryHistoryEntry } from '@/src/types';
import { cn } from '@/src/utils/cn';

type RecoveryTabId =
  | 'overview'
  | 'planner'
  | 'approvals'
  | 'execution'
  | 'history';

export function RecoveryPage() {
  useDocumentTitle('Recovery & Self-Healing');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const incidentParam = searchParams.get('incident');

  const [recSnap, setRecSnap] = useState<RecoverySnapshot | null>(null);
  const [incSnap, setIncSnap] = useState<IncidentSnapshot | null>(null);
  const [rcaSnap, setRcaSnap] = useState<RCASnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<RecoveryTabId>('overview');
  const [incidentFilter, setIncidentFilter] = useState<string>(
    incidentParam ?? 'all'
  );
  const [workflowIncidentId, setWorkflowIncidentId] = useState<string>(
    incidentParam ?? 'INC-1024'
  );
  const [selectedHealingId, setSelectedHealingId] = useState<string | null>(
    null
  );
  const [notice, setNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [rec, inc, rca] = await Promise.all([
        recoveryService.getRecoveryActions(),
        incidentService.getIncidents(),
        rootCauseService.getSnapshot(),
      ]);
      setRecSnap(rec);
      setIncSnap(inc);
      setRcaSnap(rca);

      if (incidentParam) {
        setIncidentFilter(incidentParam);
        const exists = inc.incidents.some((i) => i.id === incidentParam);
        if (exists) {
          setWorkflowIncidentId(incidentParam);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [incidentParam]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const activeWorkflowIncident = useMemo(() => {
    if (!incSnap) return null;
    return (
      incSnap.incidents.find((i) => i.id === workflowIncidentId) ??
      incSnap.incidents[0] ??
      null
    );
  }, [incSnap, workflowIncidentId]);

  const pendingApprovalsCount = useMemo(
    () =>
      recSnap?.approvals.filter((a) => a.status === 'Pending').length ?? 0,
    [recSnap]
  );

  const handleRequestApproval = async (healingId: string) => {
    const next = await recoveryService.createApprovalRequest(healingId);
    setRecSnap(next);
    setNotice({
      tone: 'success',
      text: `Approval request created for ${healingId}. Review it in the Approval Queue to unlock simulated execution.`,
    });
  };

  const handleUpdateParameters = async (
    healingId: string,
    params: Record<string, string>
  ) => {
    const next = await recoveryService.updateHealingParameters(healingId, params);
    setRecSnap(next);
    setNotice({
      tone: 'success',
      text: `Updated execution parameters for ${healingId}.`,
    });
  };

  const handleOpenExecute = (rec: HealingRecommendation) => {
    setSelectedHealingId(rec.id);
    setActiveTab('execution');
  };

  const handleAssociateCatalogAction = async (
    catalogActionId: string,
    incidentId: string
  ) => {
    const next = await recoveryService.createHealingPlan(
      catalogActionId,
      incidentId
    );
    setRecSnap(next);
    setIncidentFilter(incidentId);
    setNotice({
      tone: 'success',
      text: `Added catalog action to healing plan for ${incidentId}.`,
    });
  };

  const handleApprove = async (approvalId: string) => {
    const [nextRec, nextInc] = await Promise.all([
      recoveryService.approveRecoveryAction(approvalId),
      incidentService.getIncidents(),
    ]);
    setRecSnap(nextRec);
    setIncSnap(nextInc);
    setNotice({
      tone: 'success',
      text: `Approved ${approvalId}. Simulated execution is now unlocked in the Execution Simulator.`,
    });
  };

  const handleReject = async (approvalId: string, reason: string) => {
    const [nextRec, nextInc] = await Promise.all([
      recoveryService.rejectRecoveryAction(approvalId, reason),
      incidentService.getIncidents(),
    ]);
    setRecSnap(nextRec);
    setIncSnap(nextInc);
    setNotice({
      tone: 'error',
      text: `Rejected ${approvalId}. Simulated execution remains blocked by governance policy.`,
    });
  };

  const handleExecuteSimulation = async (
    healingId: string,
    mode: 'success' | 'verification_failed'
  ) => {
    try {
      const result = await recoveryService.executeRecoverySimulation(
        healingId,
        mode
      );
      const nextInc = await incidentService.getIncidents();
      setRecSnap(result.snapshot);
      setIncSnap(nextInc);
      setNotice({
        tone:
          result.historyEntry.result === 'Recovery Successful'
            ? 'success'
            : 'error',
        text: `Simulated execution ${result.historyEntry.id} finished (${result.historyEntry.result}). Review parity checks below.`,
      });
      return { historyEntry: result.historyEntry };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to execute simulation.';
      setNotice({ tone: 'error', text: msg });
      throw err;
    }
  };

  const handleResolveIncident = async (incidentId: string) => {
    const nextInc = await incidentService.updateIncidentStatus(
      incidentId,
      'Resolved',
      'Verification Engine',
      'Resolved after simulated post-recovery verification passed SLA thresholds.'
    );
    const nextRec = await recoveryService.getRecoveryActions();
    setIncSnap(nextInc);
    setRecSnap(nextRec);
    setNotice({
      tone: 'success',
      text: `Incident ${incidentId} marked Resolved after verification.`,
    });
  };

  const handleReopenIncident = async (incidentId: string) => {
    const nextInc = await incidentService.updateIncidentStatus(
      incidentId,
      'Investigating',
      'Verification Engine',
      'Reopened incident because post-recovery verification failed SLA checks.'
    );
    const nextRec = await recoveryService.getRecoveryActions();
    setIncSnap(nextInc);
    setRecSnap(nextRec);
    setNotice({
      tone: 'error',
      text: `Incident ${incidentId} reopened for further investigation.`,
    });
  };

  const handleExportReport = (entry: RecoveryHistoryEntry) => {
    const blob = new Blob([JSON.stringify(entry, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${entry.id}-${entry.incidentId}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setNotice({
      tone: 'success',
      text: `Exported simulated recovery log report for ${entry.id}.`,
    });
  };

  if (loading || !recSnap || !incSnap || !rcaSnap) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Recovery & Self-Healing"
          description="Plan corrective remediation actions, enforce human-in-the-loop governance approvals, simulate recovery execution, and verify SLA restoration."
          icon={Wrench}
        />
        <LoadingState variant="page" />
      </div>
    );
  }

  const tabs: Array<{ id: RecoveryTabId; label: string }> = [
    { id: 'overview', label: 'Overview & Workflow' },
    { id: 'planner', label: 'Healing Planner & Catalog' },
    { id: 'approvals', label: `Approval Queue (${pendingApprovalsCount})` },
    { id: 'execution', label: 'Execution & Verification' },
    { id: 'history', label: 'History & Audit Trail' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Recovery & Self-Healing"
        description="Plan corrective remediation actions, enforce human-in-the-loop governance approvals, simulate recovery execution, and verify SLA restoration."
        icon={Wrench}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => void loadAll()}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/root-cause-analysis')}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>RCA Workspace</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/incidents')}
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Incidents</span>
            </Button>
          </>
        }
      />

      {/* Simulation & Governance Guardrail Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <Info
            className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <span>
            Controlled Simulation Sandbox: Recovery actions, approvals, and verification parity checks run strictly against synchronized local mock state. No real pipelines, databases, or cluster nodes are altered.
          </span>
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-primary)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Human-Approval Gate Active
        </span>
      </div>

      {notice && (
        <div
          role="status"
          className={cn(
            'flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs',
            notice.tone === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
          )}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-medium underline hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Module Navigation Tabs */}
      <nav
        aria-label="Recovery module sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
              activeTab === tab.id
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'overview' && (
        <div className="space-y-8">
          <RecoveryOverview
            kpis={recSnap.kpis}
            trend7d={recSnap.trend7d}
            approvals={recSnap.approvals}
            history={recSnap.history}
            onJumpToApprovals={() => setActiveTab('approvals')}
          />

          {activeWorkflowIncident && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">
                    Active Incident Scope for End-to-End Lifecycle
                  </span>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Switch incidents to inspect unified observability, RCA findings, healing plans, approvals, and verification parity.
                  </p>
                </div>
                <select
                  aria-label="Select incident for workflow view"
                  value={activeWorkflowIncident.id}
                  onChange={(e) => setWorkflowIncidentId(e.target.value)}
                  className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
                >
                  {incSnap.incidents.map((inc) => (
                    <option key={inc.id} value={inc.id}>
                      {inc.id} — {inc.title} ({inc.status})
                    </option>
                  ))}
                </select>
              </div>

              <OperationalWorkflow
                incident={activeWorkflowIncident}
                investigation={rcaSnap.investigations.find(
                  (inv) => inv.incidentId === activeWorkflowIncident.id
                )}
                recommendations={recSnap.recommendations.filter(
                  (r) => r.incidentId === activeWorkflowIncident.id
                )}
                approvals={recSnap.approvals.filter(
                  (a) => a.incidentId === activeWorkflowIncident.id
                )}
                executions={recSnap.history.filter(
                  (h) => h.incidentId === activeWorkflowIncident.id
                )}
                verification={recSnap.verifications.find(
                  (v) => v.incidentId === activeWorkflowIncident.id
                )}
              />

              <UnifiedCommandView
                incident={activeWorkflowIncident}
                investigation={rcaSnap.investigations.find(
                  (inv) => inv.incidentId === activeWorkflowIncident.id
                )}
                recommendations={recSnap.recommendations.filter(
                  (r) => r.incidentId === activeWorkflowIncident.id
                )}
                approvals={recSnap.approvals.filter(
                  (a) => a.incidentId === activeWorkflowIncident.id
                )}
                verification={recSnap.verifications.find(
                  (v) => v.incidentId === activeWorkflowIncident.id
                )}
                onNavigate={(path) => navigate(path)}
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'planner' && (
        <div className="space-y-8">
          <HealingPlanner
            recommendations={recSnap.recommendations}
            incidentFilter={incidentFilter}
            onChangeIncidentFilter={setIncidentFilter}
            onRequestApproval={handleRequestApproval}
            onUpdateParameters={handleUpdateParameters}
            onOpenExecute={handleOpenExecute}
            onNavigateToApprovals={() => setActiveTab('approvals')}
          />

          <RecoveryActionCatalog
            catalog={recSnap.catalog}
            incidents={incSnap.incidents}
            onAssociateWithIncident={handleAssociateCatalogAction}
          />
        </div>
      )}

      {activeTab === 'approvals' && (
        <ApprovalQueue
          approvals={recSnap.approvals}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}

      {activeTab === 'execution' && (
        <div className="space-y-8">
          <RecoveryExecution
            recommendations={recSnap.recommendations}
            initialSelectedHealingId={selectedHealingId}
            onExecuteSimulation={handleExecuteSimulation}
          />

          <RecoveryVerification
            verifications={recSnap.verifications}
            onResolveIncident={handleResolveIncident}
            onReopenIncident={handleReopenIncident}
          />
        </div>
      )}

      {activeTab === 'history' && (
        <RecoveryHistory
          history={recSnap.history}
          auditLog={recSnap.auditLog}
          onExportReport={handleExportReport}
        />
      )}
    </div>
  );
}
