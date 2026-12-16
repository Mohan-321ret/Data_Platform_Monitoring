import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { operationsStore } from './operationsStore';
import { buildNineRcaStages } from '@/src/data/rootCauseMockData';
import type {
  CreateInvestigationInput,
  EvidenceCorrelationItem,
  InvestigationCase,
  RCACategoryBreakdownItem,
  RCAFinding,
  RCAFindingStatus,
  RCAInvestigationKPIs,
  RCATrendPoint,
} from '@/src/types';

export interface RCASnapshot {
  kpis: RCAInvestigationKPIs;
  trend7d: RCATrendPoint[];
  categorySummary: RCACategoryBreakdownItem[];
  investigations: InvestigationCase[];
}

/**
 * Service interface prepared for future Python FastAPI + AI Agent backend endpoints.
 */
class RootCauseService {
  async getSnapshot(): Promise<RCASnapshot> {
    const st = operationsStore.getState();
    return simulateMockLatency(
      {
        kpis: { ...st.rcaKpis },
        trend7d: [...st.rcaTrend7d],
        categorySummary: [...st.rcaCategorySummary],
        investigations: st.investigations.map((i) => ({ ...i })),
      },
      70
    );
  }

  async getInvestigationDetails(id: string): Promise<InvestigationCase | undefined> {
    const st = operationsStore.getState();
    const match = st.investigations.find((i) => i.id === id);
    return simulateMockLatency(match ? { ...match } : undefined, 50);
  }

  async getRootCauseFindings(investigationId: string): Promise<RCAFinding[]> {
    const st = operationsStore.getState();
    const match = st.investigations.find((i) => i.id === investigationId);
    return simulateMockLatency(match ? [...match.findings] : [], 50);
  }

  async getEvidenceCorrelation(
    investigationId: string
  ): Promise<EvidenceCorrelationItem[]> {
    const st = operationsStore.getState();
    const match = st.investigations.find((i) => i.id === investigationId);
    return simulateMockLatency(match ? [...match.evidence] : [], 50);
  }

  async createInvestigation(
    input: CreateInvestigationInput
  ): Promise<{ investigation: InvestigationCase; snapshot: RCASnapshot }> {
    const st = operationsStore.getState();
    const nextNum = 901 + st.investigations.length;
    const newId = `INV-${nextNum}`;
    const incidentId = input.incidentReference || 'INC-1024';

    const newCase: InvestigationCase = {
      id: newId,
      name: input.name.trim() || `${input.relatedPipeline} Investigation`,
      incidentId,
      issueType: input.issueType,
      relatedPipeline: input.relatedPipeline,
      relatedDataset: input.relatedDataset,
      relatedResource: input.relatedResource,
      description:
        input.description.trim() ||
        `Simulated multi-signal investigation for ${input.issueType} affecting ${input.relatedPipeline}.`,
      timeRange: input.timeRange,
      status: 'Running',
      createdAt: operationsStore.getTimestampLabel(),
      primaryRootCause: `Simulated diagnosis pending stage completion for ${input.relatedPipeline} (${input.issueType}).`,
      overallConfidencePct: 86,
      affectedComponents: [
        input.relatedPipeline,
        input.relatedDataset,
        input.relatedResource,
      ],
      downstreamImpact: ['Silver Mart Layer', 'Gold Analytics Mart', 'Executive BI'],
      contributingFactors: [
        `Trigger categorized under ${input.issueType}`,
        `Resource contention or schema divergence observed on ${input.relatedResource}`,
      ],
      stages: buildNineRcaStages(0, 1),
      findings: [
        {
          id: `FND-${nextNum}-1`,
          rank: 1,
          title: `Finding 1 — Simulated ${input.issueType} Signal`,
          category:
            input.issueType === 'Schema drift event'
              ? 'Schema Drift'
              : input.issueType === 'Data quality failure'
              ? 'Data Quality Failure'
              : input.issueType === 'Resource bottleneck'
              ? 'Memory Exhaustion'
              : 'Pipeline Execution Failure',
          resourceOrAsset: input.relatedResource,
          observedMetric: 'Anomaly threshold exceeded',
          expectedMetric: 'Within nominal SLA band',
          severity: 'High',
          confidencePct: 88,
          status: 'Pending Review',
          explanation:
            'Synthesized from local mock rules correlating pipeline execution delay with resource telemetry.',
          supportingSignals: [
            `Deviation flagged on ${input.relatedPipeline} within ${input.timeRange}`,
            `Correlated telemetry alert on ${input.relatedDataset}`,
          ],
          contradictingSignals: ['No concurrent infrastructure outage detected in secondary AZ'],
          missingEvidence: ['Live worker stack trace (unavailable in mock mode)'],
          verificationSteps: [
            'Validate simulated findings against Healing Planner recommendations',
          ],
        },
      ],
      evidence: [
        {
          id: `EV-${nextNum}-1`,
          timestamp: operationsStore.getTimeShortLabel(),
          relativeTime: 'T-06m',
          sourceModule: 'Pipeline Observability',
          signalName: `${input.relatedPipeline} anomaly detected`,
          observedMetric: 'SLA deviation',
          expectedMetric: 'Nominal',
          deviation: 'Outside baseline',
          relevance: 'Primary',
          summary: `Triggered investigation workflow ${newId} for ${input.relatedDataset}.`,
        },
        {
          id: `EV-${nextNum}-2`,
          timestamp: operationsStore.getTimeShortLabel(),
          relativeTime: 'T+00m',
          sourceModule: 'Resource Intelligence',
          signalName: `${input.relatedResource} telemetry spike`,
          observedMetric: 'Elevated load',
          expectedMetric: 'Baseline load',
          deviation: '+28%',
          relevance: 'Supporting',
          summary: 'Mock correlation linked resource elevation with pipeline failure.',
        },
      ],
      notes: [],
    };

    operationsStore.updateState((draft) => {
      draft.investigations.unshift(newCase);
      operationsStore.appendIncidentTimeline(
        incidentId,
        'RCA Workspace',
        `Investigation ${newId} Started`,
        `Initiated 9-stage simulated RCA workflow for ${input.relatedPipeline}.`
      );
      operationsStore.appendAuditLog(
        'Incident Lifecycle',
        'RCA Workspace',
        incidentId,
        `Created simulated investigation ${newId}: ${newCase.name}`
      );
    });

    const snapshot = await this.getSnapshot();
    return { investigation: newCase, snapshot };
  }

  async advanceInvestigationWorkflow(
    investigationId: string,
    completedStageCount: number
  ): Promise<RCASnapshot> {
    operationsStore.updateState((draft) => {
      const inv = draft.investigations.find((i) => i.id === investigationId);
      if (!inv) return;
      const isDone = completedStageCount >= 9;
      inv.stages = buildNineRcaStages(
        completedStageCount,
        isDone ? undefined : completedStageCount + 1
      );
      inv.status = isDone ? 'Completed' : 'Running';
      if (isDone) {
        inv.primaryRootCause = `Simulated correlation identified primary ${inv.findings[0]?.category ?? 'operational'} bottleneck on ${inv.relatedResource} affecting ${inv.relatedPipeline}.`;
      }
    });
    return this.getSnapshot();
  }

  async updateFindingStatus(
    investigationId: string,
    findingId: string,
    status: RCAFindingStatus
  ): Promise<RCASnapshot> {
    operationsStore.updateState((draft) => {
      const inv = draft.investigations.find((i) => i.id === investigationId);
      if (!inv) return;
      inv.findings = inv.findings.map((f) =>
        f.id === findingId ? { ...f, status } : f
      );
      const confirmed = inv.findings.find((f) => f.status === 'Confirmed');
      if (confirmed) {
        inv.primaryRootCause = `${confirmed.title}: ${confirmed.observedMetric} observed vs ${confirmed.expectedMetric} expected (${confirmed.confidencePct}% simulated confidence).`;
        inv.overallConfidencePct = confirmed.confidencePct;
        const linkedInc = draft.incidents.find((inc) => inc.id === inv.incidentId);
        if (linkedInc) {
          linkedInc.rootCauseSummary = confirmed.title;
          linkedInc.confidencePct = confirmed.confidencePct;
        }
      }
      operationsStore.appendIncidentTimeline(
        inv.incidentId,
        'Lead Engineer',
        `Finding ${status}`,
        `${findingId} marked as ${status} in ${inv.id}.`
      );

      // Cross-module integration: Root Cause Analysis -> Recovery
      if (status === 'Confirmed' && confirmed) {
        const hasExistingRec = draft.healingRecommendations.some(
          (r) => r.incidentId === inv.incidentId
        );
        if (!hasExistingRec) {
          const newHealId = `HEAL-${220 + draft.healingRecommendations.length}`;
          draft.healingRecommendations.unshift({
            id: newHealId,
            actionName: `Targeted Mitigation for ${confirmed.category}`,
            incidentId: inv.incidentId,
            rootCause: confirmed.title,
            expectedBenefit: `Mitigate ${confirmed.observedMetric} back toward ${confirmed.expectedMetric}`,
            riskLevel: 'Medium',
            estimatedRecoveryTime: '4 min',
            requiresApproval: true,
            status: 'Suggested',
            parameters: {
              targetAsset: confirmed.resourceOrAsset,
              mode: 'Controlled Rollout',
            },
            expectedImpactSummary: `Generated automatically after confirming ${confirmed.id} in Root Cause Analysis.`,
          });
        }
        auditService.logEvent({
          user: 'Elena Rostova',
          action: 'Root cause confirmed',
          actionType: 'Approve',
          module: 'Root Cause Analysis',
          resource: `${inv.id} / ${inv.incidentId}`,
          description: `Confirmed ${confirmed.title} (${confirmed.confidencePct}% confidence) and linked recovery recommendations.`,
        });
      }
    });
    return this.getSnapshot();
  }

  async addInvestigationNote(
    investigationId: string,
    note: string
  ): Promise<RCASnapshot> {
    if (!note.trim()) return this.getSnapshot();
    operationsStore.updateState((draft) => {
      const inv = draft.investigations.find((i) => i.id === investigationId);
      if (!inv) return;
      inv.notes.unshift(`[${operationsStore.getTimeShortLabel()}] ${note.trim()}`);
      operationsStore.appendIncidentTimeline(
        inv.incidentId,
        'Investigator',
        'Investigation Note Added',
        note.trim()
      );
    });
    return this.getSnapshot();
  }

  async markInvestigationComplete(investigationId: string): Promise<RCASnapshot> {
    operationsStore.updateState((draft) => {
      const inv = draft.investigations.find((i) => i.id === investigationId);
      if (!inv) return;
      inv.status = 'Completed';
      inv.stages = buildNineRcaStages(9);
      operationsStore.appendIncidentTimeline(
        inv.incidentId,
        'Investigator',
        'Investigation Completed',
        `RCA case ${inv.id} finalized with ${inv.overallConfidencePct}% top finding confidence.`
      );
    });
    return this.getSnapshot();
  }
}

export const rootCauseService = new RootCauseService();
