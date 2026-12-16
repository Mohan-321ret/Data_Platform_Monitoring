import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Columns3,
  ExternalLink,
  GitFork,
  History,
  RefreshCw,
  Search,
  ShieldAlert,
  Workflow,
} from 'lucide-react';
import { LoadingState, PageHeader } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import {
  impactAnalysisService,
  type AnalyzeImpactInput,
} from '@/src/services/impactAnalysisService';
import { incidentService } from '@/src/services/incidentService';
import { lineageService } from '@/src/services/lineageService';
import type {
  ColumnLineageMapping,
  DependencyTraversalResult,
  ImpactAnalysisResult,
  LineageActivityPoint,
  LineageEdgeRecord,
  LineageHealthIssue,
  LineageHealthIssueStatus,
  LineageHealthSummary,
  LineageHistoryEvent,
  LineageNodeRecord,
  LineageOverviewKPIs,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { ColumnLineage } from './components/ColumnLineage';
import { DependencyExplorer } from './components/DependencyExplorer';
import { ImpactAnalysisPanel } from './components/ImpactAnalysisPanel';
import { LineageGraph, type LineageHighlightMode } from './components/LineageGraph';
import { LineageHealth } from './components/LineageHealth';
import { LineageHistory } from './components/LineageHistory';
import { LineageOverview } from './components/LineageOverview';
import { LineageSearch } from './components/LineageSearch';
import { NodeDetailsPanel } from './components/NodeDetailsPanel';

type LineageTab =
  | 'graph'
  | 'dependencies'
  | 'impact'
  | 'columns'
  | 'search'
  | 'governance';

const TABS: Array<{ id: LineageTab; label: string; icon: typeof GitFork }> = [
  { id: 'graph', label: 'Lineage Graph & Overview', icon: GitFork },
  { id: 'dependencies', label: 'Dependency Explorer', icon: Workflow },
  { id: 'impact', label: 'Impact Analysis', icon: ShieldAlert },
  { id: 'columns', label: 'Column Lineage', icon: Columns3 },
  { id: 'search', label: 'Global Search', icon: Search },
  { id: 'governance', label: 'History & Health', icon: History },
];

export function DataLineagePage() {
  useDocumentTitle('Data Lineage & Impact Analysis');
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<LineageTab>('graph');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [kpis, setKpis] = useState<LineageOverviewKPIs | null>(null);
  const [activity7d, setActivity7d] = useState<LineageActivityPoint[]>([]);
  const [nodes, setNodes] = useState<LineageNodeRecord[]>([]);
  const [edges, setEdges] = useState<LineageEdgeRecord[]>([]);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('ds-customer-silver');
  const [highlightMode, setHighlightMode] = useState<LineageHighlightMode>('connected');
  const [selectedNodeDetails, setSelectedNodeDetails] = useState<{
    node: LineageNodeRecord;
    upstream: DependencyTraversalResult;
    downstream: DependencyTraversalResult;
  } | null>(null);

  const [explorerDatasetId, setExplorerDatasetId] = useState<string>('ds-customer-silver');
  const [explorerUpstream, setExplorerUpstream] = useState<DependencyTraversalResult | null>(null);
  const [explorerDownstream, setExplorerDownstream] = useState<DependencyTraversalResult | null>(null);

  const [impactSeedNodeId, setImpactSeedNodeId] = useState<string | null>(null);
  const [impactResult, setImpactResult] = useState<ImpactAnalysisResult | null>(null);

  const [columnMappings, setColumnMappings] = useState<ColumnLineageMapping[]>([]);
  const [historyEvents, setHistoryEvents] = useState<LineageHistoryEvent[]>([]);
  const [healthSummary, setHealthSummary] = useState<LineageHealthSummary | null>(null);
  const [healthIssues, setHealthIssues] = useState<LineageHealthIssue[]>([]);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [createdIncidentId, setCreatedIncidentId] = useState<string | null>(null);

  const loadAll = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const [overview, graph, cols, history, health] = await Promise.all([
        lineageService.getOverview(),
        lineageService.getLineageGraph(),
        lineageService.getColumnLineage(),
        lineageService.getLineageHistory(),
        lineageService.getLineageHealth(),
      ]);

      setKpis(overview.kpis);
      setActivity7d(overview.activity7d);
      setNodes(graph.nodes);
      setEdges(graph.edges);
      setColumnMappings(cols);
      setHistoryEvents(history);
      setHealthSummary(health.summary);
      setHealthIssues(health.issues);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  useEffect(() => {
    if (!selectedNodeId) {
      setSelectedNodeDetails(null);
      return;
    }
    let cancelled = false;
    void lineageService.getNodeDetails(selectedNodeId).then((details) => {
      if (!cancelled) {
        setSelectedNodeDetails(details);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedNodeId]);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      lineageService.getUpstreamDependencies(explorerDatasetId),
      lineageService.getDownstreamDependencies(explorerDatasetId),
    ]).then(([up, down]) => {
      if (!cancelled) {
        setExplorerUpstream(up);
        setExplorerDownstream(down);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [explorerDatasetId]);

  const showNotice = useCallback((message: string) => {
    setFeedbackNotice(message);
  }, []);

  const jumpToNodeInGraph = useCallback(
    (nodeId: string, mode: LineageHighlightMode = 'connected') => {
      setSelectedNodeId(nodeId);
      setHighlightMode(mode);
      setActiveTab('graph');
    },
    []
  );

  const handleAnalyzeFromNode = useCallback(async (node: LineageNodeRecord) => {
    setImpactSeedNodeId(node.id);
    setActiveTab('impact');
    const triggerType =
      node.category === 'pipeline'
        ? 'pipeline'
        : node.category === 'source'
        ? 'source'
        : 'dataset';
    const result = await impactAnalysisService.analyzeImpact({
      targetNodeId: node.id,
      triggerType,
      issueSummary: `Simulated downstream impact propagation starting from ${node.label}.`,
    });
    setImpactResult(result);
  }, []);

  const handleRunImpactAnalysis = useCallback(async (input: AnalyzeImpactInput) => {
    const result = await impactAnalysisService.analyzeImpact(input);
    setImpactResult(result);
  }, []);

  const handleExportImpactReport = useCallback(
    (result: ImpactAnalysisResult) => {
      const payload = JSON.stringify(result, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `lineage-impact-${result.targetNodeId}-${result.id}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      showNotice(`Exported simulated impact report (${result.id}) for ${result.targetLabel}.`);
    },
    [showNotice]
  );

  const handleCreateImpactIncident = useCallback(
    async (result: ImpactAnalysisResult) => {
      const created = await incidentService.createIncidentFromImpact(result);
      setCreatedIncidentId(created.incident.id);
      showNotice(
        `Created incident ${created.incident.id} for ${result.targetLabel} affecting ${result.affectedConsumersCount} downstream BI consumers.`
      );
    },
    [showNotice]
  );

  const handleUpdateHealthStatus = useCallback(
    async (issueId: string, status: LineageHealthIssueStatus) => {
      const updated = await lineageService.updateHealthIssueStatus(issueId, status);
      setHealthSummary(updated.summary);
      setHealthIssues(updated.issues);
      const overview = await lineageService.getOverview();
      setKpis(overview.kpis);
      showNotice(`Lineage health issue ${issueId} updated to "${status}".`);
    },
    [showNotice]
  );

  if (loading || !kpis || !healthSummary) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Data Lineage & Impact Analysis"
          description="Trace end-to-end data flow across sources, pipelines, medallion layers, and consumers, and simulate downstream impact propagation."
        />
        <LoadingState variant="page" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Lineage & Impact Analysis"
        description="Trace end-to-end data flow across source systems, medallion transformations, and business consumers, and simulate downstream impact."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={refreshing}
              onClick={() => void loadAll(true)}
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')}
                aria-hidden="true"
              />
              <span>{refreshing ? 'Refreshing...' : 'Refresh Lineage'}</span>
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setActiveTab('impact');
              }}
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Simulate Impact Analysis</span>
            </Button>
          </>
        }
      />

      {feedbackNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300"
        >
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{feedbackNotice}</span>
          </div>
          <div className="flex items-center gap-3">
            {createdIncidentId && (
              <button
                type="button"
                onClick={() =>
                  navigate(`/incidents?incident=${encodeURIComponent(createdIncidentId)}`)
                }
                className="inline-flex items-center gap-1 font-semibold text-emerald-200 underline hover:text-white cursor-pointer"
              >
                <span>Open {createdIncidentId}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setFeedbackNotice(null);
                setCreatedIncidentId(null);
              }}
              className="font-medium text-emerald-200 underline hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Module Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Data Lineage Sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-2"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                isActive
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/40'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] border border-transparent'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview + Interactive Lineage Graph + Right Node Details */}
      {activeTab === 'graph' && (
        <div className="space-y-6">
          <LineageOverview kpis={kpis} activity7d={activity7d} />

          <section aria-labelledby="dl-graph-heading" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  id="dl-graph-heading"
                  className="text-base font-semibold text-[var(--text-primary)]"
                >
                  Interactive End-to-End Data Lineage Graph
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Left-to-right flow across Source Systems → Ingestion Pipelines → Bronze → Transformations → Silver → Gold → Business Consumers. Click any node to inspect metadata and trace upstream or downstream paths.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> Healthy
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-400" /> Warning
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400" /> Critical
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div
                className={cn(
                  selectedNodeDetails ? 'lg:col-span-8' : 'lg:col-span-12'
                )}
              >
                <LineageGraph
                  nodes={nodes}
                  edges={edges}
                  selectedNodeId={selectedNodeId}
                  highlightMode={highlightMode}
                  onSelectNode={setSelectedNodeId}
                  onChangeHighlightMode={setHighlightMode}
                />
              </div>

              {selectedNodeDetails && (
                <div className="lg:col-span-4">
                  <NodeDetailsPanel
                    node={selectedNodeDetails.node}
                    upstream={selectedNodeDetails.upstream}
                    downstream={selectedNodeDetails.downstream}
                    onClose={() => setSelectedNodeId(null)}
                    onViewFullLineage={() => setHighlightMode('connected')}
                    onViewUpstream={() => setHighlightMode('upstream')}
                    onViewDownstream={() => setHighlightMode('downstream')}
                    onAnalyzeImpact={(node) => void handleAnalyzeFromNode(node)}
                  />
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: Upstream & Downstream Dependency Explorer */}
      {activeTab === 'dependencies' && explorerUpstream && explorerDownstream && (
        <DependencyExplorer
          nodes={nodes}
          selectedDatasetId={explorerDatasetId}
          upstream={explorerUpstream}
          downstream={explorerDownstream}
          onSelectDatasetId={setExplorerDatasetId}
          onJumpToNode={(id) => jumpToNodeInGraph(id, 'connected')}
        />
      )}

      {/* Tab 3: Impact Analysis Engine */}
      {activeTab === 'impact' && (
        <ImpactAnalysisPanel
          nodes={nodes}
          edges={edges}
          initialNodeId={impactSeedNodeId}
          activeResult={impactResult}
          onRunAnalysis={handleRunImpactAnalysis}
          onExportReport={handleExportImpactReport}
          onViewLineageNode={(id) => jumpToNodeInGraph(id, 'downstream')}
          onCreateIncident={handleCreateImpactIncident}
          onCloseAnalysis={() => setImpactResult(null)}
        />
      )}

      {/* Tab 4: Column-Level Data Lineage */}
      {activeTab === 'columns' && <ColumnLineage mappings={columnMappings} />}

      {/* Tab 5: Global Lineage Search */}
      {activeTab === 'search' && (
        <LineageSearch
          nodes={nodes}
          edges={edges}
          onSelectNodeAndJump={(id) => jumpToNodeInGraph(id, 'connected')}
        />
      )}

      {/* Tab 6: Lineage Health Monitoring & Change History */}
      {activeTab === 'governance' && (
        <div className="space-y-8">
          <LineageHealth
            summary={healthSummary}
            issues={healthIssues}
            onInspectAffectedLineage={(id) => jumpToNodeInGraph(id, 'connected')}
            onUpdateIssueStatus={handleUpdateHealthStatus}
          />
          <LineageHistory
            events={historyEvents}
            onInspectNode={(id) => jumpToNodeInGraph(id, 'connected')}
          />
        </div>
      )}
    </div>
  );
}
