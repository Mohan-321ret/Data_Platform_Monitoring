import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { notificationService } from './notificationService';
import { operationsStore } from './operationsStore';
import type {
  ImpactAnalysisResult,
  IncidentLifecycleStatus,
  IncidentOverviewKPIs,
  IncidentRecord,
  IncidentSeverityTrendPoint,
  OpsSeverity,
} from '@/src/types';

export interface IncidentSnapshot {
  kpis: IncidentOverviewKPIs;
  trend7d: IncidentSeverityTrendPoint[];
  owners: string[];
  incidents: IncidentRecord[];
}

/**
 * Incident Management service prepared for FastAPI backend integration.
 */
class IncidentService {
  async getIncidents(): Promise<IncidentSnapshot> {
    const st = operationsStore.getState();
    return simulateMockLatency(
      {
        kpis: { ...st.incidentKpis },
        trend7d: [...st.incidentTrend7d],
        owners: [...st.incidentOwners],
        incidents: st.incidents.map((i) => ({ ...i })),
      },
      70
    );
  }

  async createIncidentFromImpact(
    impact: ImpactAnalysisResult
  ): Promise<{ incident: IncidentRecord; snapshot: IncidentSnapshot }> {
    const st = operationsStore.getState();
    const nextId = `INC-${1029 + st.incidents.length}`;
    const nowLabel = operationsStore.getTimestampLabel();
    const incident: IncidentRecord = {
      id: nextId,
      title: `Lineage Impact: ${impact.targetLabel} (${impact.triggerType})`,
      description: impact.issueSummary,
      severity: impact.severity === 'Critical' ? 'Critical' : 'High',
      status: 'New',
      category:
        impact.triggerType === 'schema_change'
          ? 'Schema Intelligence'
          : impact.triggerType === 'quality_failure'
          ? 'Data Quality'
          : 'Pipeline Performance',
      sourceSystem: 'Data Lineage Impact Engine',
      relatedPipeline: impact.affectedPipelines[0]?.pipelineName ?? 'Customer Silver Transformation',
      relatedDataset: impact.affectedDatasets[0]?.datasetName ?? impact.targetLabel,
      relatedResource: 'worker-silver-03',
      assignedTo: 'Alex Morgan',
      createdAt: nowLabel,
      updatedAt: nowLabel,
      originalAlert: `${impact.directlyAffectedCount} direct datasets and ${impact.affectedConsumersCount} BI consumers affected.`,
      predictiveSignal: 'Generated from Lineage Impact Analysis blast radius check.',
      rootCauseSummary: impact.issueSummary,
      confidencePct: 86,
      downstreamConsumers: impact.affectedConsumers.map((c) => c.consumerName),
      evidenceSummary: {
        logs: [`Impact analysis ${impact.id} flagged ${impact.affectedPipelinesCount} pipelines.`],
        resourceMetrics: ['Blast radius depth: ' + impact.totalDependencyDepth],
        qualityFailures: [impact.issueSummary],
        schemaDriftEvents: [],
        lineageDependencies: impact.dependencyChain.slice(0, 4),
      },
      timeline: [
        {
          id: `act-${Date.now()}`,
          timestamp: operationsStore.getTimeShortLabel(),
          actor: 'Data Lineage Explorer',
          action: 'Incident Created from Impact Analysis',
          detail: `Created ${nextId} affecting ${impact.affectedConsumersCount} BI consumers.`,
        },
      ],
      comments: [],
      linkedIncidents: [],
    };

    operationsStore.updateState((draft) => {
      draft.incidents.unshift(incident);
    });

    auditService.logEvent({
      user: 'Alex Morgan',
      action: 'Incident created from Lineage Impact',
      actionType: 'Create',
      module: 'Incident Management',
      resource: nextId,
      description: `Created ${incident.severity} incident from Lineage Impact ${impact.id} on ${impact.targetLabel}.`,
    });
    notificationService.pushNotification({
      title: `New incident ${nextId} created`,
      message: `${incident.title} affects ${impact.affectedConsumersCount} downstream BI consumers.`,
      severity: 'critical',
      category: 'Incident Management',
      targetPath: `/incidents?incident=${nextId}`,
    });

    const snapshot = await this.getIncidents();
    return { incident, snapshot };
  }

  async updateIncidentStatus(
    incidentId: string,
    status: IncidentLifecycleStatus,
    actor = 'Platform Engineer',
    note?: string
  ): Promise<IncidentSnapshot> {
    operationsStore.updateState((draft) => {
      const inc = draft.incidents.find((i) => i.id === incidentId);
      if (!inc) return;
      const prev = inc.status;
      inc.status = status;
      operationsStore.appendIncidentTimeline(
        incidentId,
        actor,
        `Status ${prev} → ${status}`,
        note ?? `Transitioned lifecycle state from ${prev} to ${status}.`
      );
      operationsStore.appendAuditLog(
        'Incident Lifecycle',
        actor,
        incidentId,
        `Incident ${incidentId} transitioned from ${prev} to ${status}.`
      );
    });

    auditService.logEvent({
      user: actor,
      action:
        status === 'Resolved' || status === 'Closed'
          ? `Incident marked ${status.toLowerCase()}`
          : `Incident status -> ${status}`,
      actionType: status === 'Resolved' ? 'Resolve' : 'Update',
      module: 'Incident Management',
      resource: incidentId,
      description: note ?? `Incident ${incidentId} transitioned to ${status}.`,
    });

    if (status === 'Resolved') {
      notificationService.pushNotification({
        title: `Incident ${incidentId} resolved`,
        message: note ?? `Incident ${incidentId} was resolved and verified.`,
        severity: 'success',
        category: 'Incident Management',
        targetPath: `/incidents?incident=${incidentId}`,
      });
    }

    return this.getIncidents();
  }

  async assignIncident(
    incidentId: string,
    owner: string
  ): Promise<IncidentSnapshot> {
    operationsStore.updateState((draft) => {
      const inc = draft.incidents.find((i) => i.id === incidentId);
      if (!inc) return;
      inc.assignedTo = owner;
      if (inc.status === 'New') {
        inc.status = 'Acknowledged';
      }
      operationsStore.appendIncidentTimeline(
        incidentId,
        'Incident Commander',
        'Owner Assigned',
        `Assigned ${incidentId} to ${owner}.`
      );
    });

    auditService.logEvent({
      user: 'Admin User',
      action: 'Incident assigned',
      actionType: 'Update',
      module: 'Incident Management',
      resource: incidentId,
      description: `Assigned ${incidentId} to ${owner}.`,
    });

    return this.getIncidents();
  }

  async updateIncidentSeverity(
    incidentId: string,
    severity: OpsSeverity
  ): Promise<IncidentSnapshot> {
    operationsStore.updateState((draft) => {
      const inc = draft.incidents.find((i) => i.id === incidentId);
      if (!inc) return;
      const prev = inc.severity;
      inc.severity = severity;
      operationsStore.appendIncidentTimeline(
        incidentId,
        'Incident Commander',
        `Severity ${prev} → ${severity}`,
        `Adjusted incident priority classification to ${severity}.`
      );
    });
    auditService.logEvent({
      user: 'Admin User',
      action: 'Incident severity updated',
      actionType: 'Update',
      module: 'Incident Management',
      resource: incidentId,
      description: `Adjusted severity of ${incidentId} to ${severity}.`,
    });
    return this.getIncidents();
  }

  async addIncidentComment(
    incidentId: string,
    text: string,
    kind: 'Comment' | 'Note' = 'Comment',
    author = 'Elena Rostova'
  ): Promise<IncidentSnapshot> {
    if (!text.trim()) return this.getIncidents();
    operationsStore.updateState((draft) => {
      const inc = draft.incidents.find((i) => i.id === incidentId);
      if (!inc) return;
      inc.comments.unshift({
        id: `cmt-${Date.now()}`,
        author,
        timestamp: operationsStore.getTimeShortLabel(),
        kind,
        text: text.trim(),
      });
      operationsStore.appendIncidentTimeline(
        incidentId,
        author,
        `${kind} Added`,
        text.trim()
      );
    });
    return this.getIncidents();
  }

  async linkRelatedIncident(
    incidentId: string,
    targetIncidentId: string
  ): Promise<IncidentSnapshot> {
    if (!targetIncidentId || incidentId === targetIncidentId) {
      return this.getIncidents();
    }
    operationsStore.updateState((draft) => {
      const inc = draft.incidents.find((i) => i.id === incidentId);
      if (!inc) return;
      if (!inc.linkedIncidents.includes(targetIncidentId)) {
        inc.linkedIncidents.push(targetIncidentId);
        operationsStore.appendIncidentTimeline(
          incidentId,
          'Platform Engineer',
          'Linked Related Incident',
          `Linked ${targetIncidentId} for shared dependency tracking.`
        );
      }
    });
    return this.getIncidents();
  }
}

export const incidentService = new IncidentService();
