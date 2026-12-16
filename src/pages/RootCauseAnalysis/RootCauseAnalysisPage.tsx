import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Download,
  Info,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { LoadingState, PageHeader, StatusBadge } from '@/src/components/common';
import { ConfidenceAnalysis } from '@/src/components/root-cause/ConfidenceAnalysis';
import { EvidenceCorrelation } from '@/src/components/root-cause/EvidenceCorrelation';
import { InvestigationTimeline } from '@/src/components/root-cause/InvestigationTimeline';
import { InvestigationWorkspace } from '@/src/components/root-cause/InvestigationWorkspace';
import { RCAOverview } from '@/src/components/root-cause/RCAOverview';
import { RootCauseFindings } from '@/src/components/root-cause/RootCauseFindings';
import { Button } from '@/src/components/ui/button';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import { incidentService } from '@/src/services/incidentService';
import {
  rootCauseService,
  type RCASnapshot,
} from '@/src/services/rootCauseService';
import type {
  CreateInvestigationInput,
  IncidentRecord,
  RCAFindingStatus,
} from '@/src/types';

export function RootCauseAnalysisPage() {
  useDocumentTitle('Root Cause Analysis');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const incidentParam = searchParams.get('incident');

  const [snapshot, setSnapshot] = useState<RCASnapshot | null>(null);
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>('INV-901');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const simTimerRef = useRef<number | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [rcaSnap, incSnap] = await Promise.all([
        rootCauseService.getSnapshot(),
        incidentService.getIncidents(),
      ]);
      setSnapshot(rcaSnap);
      setIncidents(incSnap.incidents);
      if (incidentParam) {
        const matched = rcaSnap.investigations.find(
          (inv) => inv.incidentId === incidentParam
        );
        if (matched) setSelectedId(matched.id);
      }
    } finally {
      setLoading(false);
    }
  }, [incidentParam]);

  useEffect(() => {
    void loadAll();
    return () => {
      if (simTimerRef.current !== null) {
        window.clearInterval(simTimerRef.current);
      }
    };
  }, [loadAll]);

  const activeInvestigation = useMemo(() => {
    if (!snapshot) return null;
    return (
      snapshot.investigations.find((i) => i.id === selectedId) ??
      snapshot.investigations[0]
    );
  }, [snapshot, selectedId]);

  const handleCreateInvestigation = async (input: CreateInvestigationInput) => {
    if (simTimerRef.current !== null) {
      window.clearInterval(simTimerRef.current);
    }
    const { investigation, snapshot: nextSnap } =
      await rootCauseService.createInvestigation(input);
    setSnapshot(nextSnap);
    setSelectedId(investigation.id);
    setNotice(
      `Started simulated 9-stage RCA workflow (${investigation.id}) for ${investigation.relatedPipeline}.`
    );

    let step = 0;
    simTimerRef.current = window.setInterval(() => {
      step += 1;
      void rootCauseService
        .advanceInvestigationWorkflow(investigation.id, step)
        .then((updated) => {
          setSnapshot(updated);
          if (step >= 9 && simTimerRef.current !== null) {
            window.clearInterval(simTimerRef.current);
            simTimerRef.current = null;
            setNotice(
              `Simulated investigation ${investigation.id} finished all 9 stages.`
            );
          }
        });
    }, 450);
  };

  const handleUpdateFindingStatus = async (
    findingId: string,
    status: RCAFindingStatus
  ) => {
    if (!activeInvestigation) return;
    const next = await rootCauseService.updateFindingStatus(
      activeInvestigation.id,
      findingId,
      status
    );
    setSnapshot(next);
    setNotice(`Finding ${findingId} marked as ${status}.`);
  };

  const handleAddNote = async (note: string) => {
    if (!activeInvestigation) return;
    const next = await rootCauseService.addInvestigationNote(
      activeInvestigation.id,
      note
    );
    setSnapshot(next);
    setNotice('Added investigation note to timeline.');
  };

  const handleMarkComplete = async () => {
    if (!activeInvestigation) return;
    const next = await rootCauseService.markInvestigationComplete(
      activeInvestigation.id
    );
    setSnapshot(next);
    setNotice(`Investigation ${activeInvestigation.id} marked Complete.`);
  };

  const handleExportReport = () => {
    if (!activeInvestigation) return;
    const blob = new Blob([JSON.stringify(activeInvestigation, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${activeInvestigation.id}-${activeInvestigation.incidentId}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setNotice(`Exported RCA report for ${activeInvestigation.id}.`);
  };

  if (loading || !snapshot || !activeInvestigation) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Root Cause Analysis"
          description="Investigate pipeline failures, resource bottlenecks, schema drift, and quality degradation using correlated platform telemetry."
          icon={Sparkles}
        />
        <LoadingState variant="page" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Root Cause Analysis"
        description="Investigate pipeline failures, resource bottlenecks, schema drift, and quality degradation using correlated platform telemetry."
        icon={Sparkles}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => void loadAll()}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportReport}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export RCA Report</span>
            </Button>
            <Button
              size="sm"
              onClick={() =>
                navigate(`/recovery?incident=${encodeURIComponent(activeInvestigation.incidentId)}`)
              }
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Plan Recovery</span>
            </Button>
          </>
        }
      />

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Simulated investigation engine: Workflow stages, confidence scores, and correlated timelines run on local mock state and are designed for future Python FastAPI &amp; AI agent services.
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

      <RCAOverview
        kpis={snapshot.kpis}
        trend7d={snapshot.trend7d}
        categorySummary={snapshot.categorySummary}
      />

      {/* Investigation Workspace */}
      <section aria-labelledby="rca-central-ws" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="rca-central-ws"
              className="text-base font-semibold text-[var(--text-primary)]"
            >
              Investigation Workspace &amp; Evidence Correlation
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Launch simulated investigations or inspect correlated telemetry, workflow progress, and confidence explainability.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                navigate(`/incidents?incident=${encodeURIComponent(activeInvestigation.incidentId)}`)
              }
            >
              View Incident {activeInvestigation.incidentId}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <InvestigationWorkspace
              investigations={snapshot.investigations}
              incidents={incidents}
              selectedId={activeInvestigation.id}
              onSelectInvestigation={setSelectedId}
              onCreateInvestigation={handleCreateInvestigation}
            />
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
              <div>
                <div className="font-mono text-[11px] text-[var(--text-muted)]">
                  {activeInvestigation.id} · Incident {activeInvestigation.incidentId} ·{' '}
                  {activeInvestigation.timeRange}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                  {activeInvestigation.name}
                </div>
              </div>
              <StatusBadge
                status={
                  activeInvestigation.status === 'Completed'
                    ? 'healthy'
                    : activeInvestigation.status === 'Running'
                    ? 'info'
                    : 'warning'
                }
                label={activeInvestigation.status}
              />
            </div>

            <InvestigationTimeline
              stages={activeInvestigation.stages}
              investigationStatus={activeInvestigation.status}
            />

            <RootCauseFindings investigation={activeInvestigation} />

            <EvidenceCorrelation evidence={activeInvestigation.evidence} />

            <ConfidenceAnalysis
              investigation={activeInvestigation}
              onUpdateFindingStatus={handleUpdateFindingStatus}
              onAddNote={handleAddNote}
              onMarkComplete={handleMarkComplete}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
