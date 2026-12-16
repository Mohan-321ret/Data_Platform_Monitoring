import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Info, RefreshCw } from 'lucide-react';
import { LoadingState, PageHeader } from '@/src/components/common';
import { IncidentDetails } from '@/src/components/incidents/IncidentDetails';
import { IncidentOverview } from '@/src/components/incidents/IncidentOverview';
import { IncidentTable } from '@/src/components/incidents/IncidentTable';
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
import type {
  IncidentLifecycleStatus,
  IncidentRecord,
  OpsSeverity,
} from '@/src/types';

export function IncidentsPage() {
  useDocumentTitle('Incident Management');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialIncidentParam = searchParams.get('incident');

  const [incSnap, setIncSnap] = useState<IncidentSnapshot | null>(null);
  const [rcaSnap, setRcaSnap] = useState<RCASnapshot | null>(null);
  const [recSnap, setRecSnap] = useState<RecoverySnapshot | null>(null);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(
    initialIncidentParam
  );
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [inc, rca, rec] = await Promise.all([
        incidentService.getIncidents(),
        rootCauseService.getSnapshot(),
        recoveryService.getRecoveryActions(),
      ]);
      setIncSnap(inc);
      setRcaSnap(rca);
      setRecSnap(rec);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const activeIncident = useMemo(() => {
    if (!incSnap || !selectedIncidentId) return null;
    return incSnap.incidents.find((i) => i.id === selectedIncidentId) ?? null;
  }, [incSnap, selectedIncidentId]);

  const handleAssignOwner = async (incidentId: string, owner: string) => {
    const next = await incidentService.assignIncident(incidentId, owner);
    setIncSnap(next);
    setNotice(`Assigned ${incidentId} to ${owner}.`);
  };

  const handleChangeStatus = async (
    incidentId: string,
    status: IncidentLifecycleStatus
  ) => {
    const next = await incidentService.updateIncidentStatus(incidentId, status);
    setIncSnap(next);
    setNotice(`Incident ${incidentId} transitioned to ${status}.`);
  };

  const handleChangeSeverity = async (
    incidentId: string,
    severity: OpsSeverity
  ) => {
    const next = await incidentService.updateIncidentSeverity(incidentId, severity);
    setIncSnap(next);
    setNotice(`Incident ${incidentId} severity updated to ${severity}.`);
  };

  const handleAddComment = async (
    incidentId: string,
    text: string,
    kind: 'Comment' | 'Note'
  ) => {
    const next = await incidentService.addIncidentComment(incidentId, text, kind);
    setIncSnap(next);
    setNotice(`Added ${kind.toLowerCase()} to ${incidentId}.`);
  };

  const handleLinkIncident = async (incidentId: string, targetId: string) => {
    const next = await incidentService.linkRelatedIncident(incidentId, targetId);
    setIncSnap(next);
    setNotice(`Linked ${targetId} to ${incidentId}.`);
  };

  const handleInvestigate = (inc: IncidentRecord) => {
    navigate(`/root-cause-analysis?incident=${encodeURIComponent(inc.id)}`);
  };

  if (loading || !incSnap || !rcaSnap || !recSnap) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Incident Management"
          description="Coordinate data reliability incidents, lifecycle transitions, ownership assignment, and cross-module investigation workflows."
          icon={AlertTriangle}
        />
        <LoadingState variant="page" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Incident Management"
        description="Coordinate data reliability incidents, lifecycle transitions, ownership assignment, and cross-module investigation workflows."
        icon={AlertTriangle}
        actions={
          <Button variant="outline" size="sm" onClick={() => void loadAll()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh Queue</span>
          </Button>
        }
      />

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Synchronized local incident state: status transitions, root cause confirmations, and recovery approvals immediately reflect across Root Cause Analysis and Recovery &amp; Self-Healing.
        </span>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-medium text-emerald-200 underline hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {activeIncident ? (
        <div className="space-y-6">
          <IncidentDetails
            incident={activeIncident}
            allIncidents={incSnap.incidents}
            owners={incSnap.owners}
            investigation={rcaSnap.investigations.find(
              (inv) => inv.incidentId === activeIncident.id
            )}
            recommendations={recSnap.recommendations.filter(
              (r) => r.incidentId === activeIncident.id
            )}
            approvals={recSnap.approvals.filter(
              (a) => a.incidentId === activeIncident.id
            )}
            executions={recSnap.history.filter(
              (h) => h.incidentId === activeIncident.id
            )}
            verification={recSnap.verifications.find(
              (v) => v.incidentId === activeIncident.id
            )}
            onBack={() => setSelectedIncidentId(null)}
            onChangeStatus={(st) => handleChangeStatus(activeIncident.id, st)}
            onAssignOwner={(owner) => handleAssignOwner(activeIncident.id, owner)}
            onChangeSeverity={(sev) =>
              handleChangeSeverity(activeIncident.id, sev)
            }
            onLinkIncident={(targetId) =>
              handleLinkIncident(activeIncident.id, targetId)
            }
            onAddComment={(txt, kind) =>
              handleAddComment(activeIncident.id, txt, kind)
            }
            onNavigateRCA={(id) =>
              navigate(`/root-cause-analysis?incident=${encodeURIComponent(id)}`)
            }
            onNavigateRecovery={(id) =>
              navigate(`/recovery?incident=${encodeURIComponent(id)}`)
            }
          />

          <UnifiedCommandView
            incident={activeIncident}
            investigation={rcaSnap.investigations.find(
              (inv) => inv.incidentId === activeIncident.id
            )}
            recommendations={recSnap.recommendations.filter(
              (r) => r.incidentId === activeIncident.id
            )}
            approvals={recSnap.approvals.filter(
              (a) => a.incidentId === activeIncident.id
            )}
            verification={recSnap.verifications.find(
              (v) => v.incidentId === activeIncident.id
            )}
            onNavigate={(path) => navigate(path)}
          />
        </div>
      ) : (
        <div className="space-y-8">
          <IncidentOverview
            kpis={incSnap.kpis}
            trend7d={incSnap.trend7d}
            incidents={incSnap.incidents}
          />
          <IncidentTable
            incidents={incSnap.incidents}
            owners={incSnap.owners}
            onViewIncident={(inc) => setSelectedIncidentId(inc.id)}
            onAssignOwner={handleAssignOwner}
            onInvestigateIncident={handleInvestigate}
            onChangeStatus={handleChangeStatus}
          />
        </div>
      )}
    </div>
  );
}
