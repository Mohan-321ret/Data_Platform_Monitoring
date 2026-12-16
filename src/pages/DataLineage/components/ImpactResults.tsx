import {
  ArrowRight,
  Download,
  GitFork,
  ShieldAlert,
  X,
} from 'lucide-react';
import { DataTable, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  AffectedConsumerImpact,
  AffectedDatasetImpact,
  AffectedPipelineImpact,
  ImpactAnalysisResult,
  LineageEdgeRecord,
  LineageNodeRecord,
  StatusVariant,
  TableColumn,
} from '@/src/types';
import { LineageGraph } from './LineageGraph';

interface ImpactResultsProps {
  result: ImpactAnalysisResult;
  nodes: LineageNodeRecord[];
  edges: LineageEdgeRecord[];
  onExportReport: (result: ImpactAnalysisResult) => void;
  onViewLineageNode: (nodeId: string) => void;
  onCreateIncident: (result: ImpactAnalysisResult) => void;
  onCloseAnalysis: () => void;
}

const STATUS_TO_VARIANT: Record<'Healthy' | 'Warning' | 'Critical', StatusVariant> = {
  Healthy: 'healthy',
  Warning: 'warning',
  Critical: 'critical',
};

export function ImpactResults({
  result,
  nodes,
  edges,
  onExportReport,
  onViewLineageNode,
  onCreateIncident,
  onCloseAnalysis,
}: ImpactResultsProps) {
  const datasetCols: TableColumn<AffectedDatasetImpact>[] = [
    {
      key: 'datasetName',
      header: 'Dataset',
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
          {r.datasetName}
        </span>
      ),
    },
    {
      key: 'layer',
      header: 'Layer',
      render: (r) => <span className="text-xs text-[var(--text-secondary)]">{r.layer}</span>,
    },
    {
      key: 'impactType',
      header: 'Impact Type',
      render: (r) => (
        <StatusBadge
          status={r.impactSeverity === 'Critical' ? 'critical' : 'warning'}
          label={r.impactType}
        />
      ),
    },
    {
      key: 'dependencyLevel',
      header: 'Dependency Level',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
          Hop {r.dependencyLevel}
        </span>
      ),
    },
    {
      key: 'currentStatus',
      header: 'Current Status',
      render: (r) => (
        <StatusBadge status={STATUS_TO_VARIANT[r.currentStatus]} label={r.currentStatus} />
      ),
    },
    {
      key: 'lastUpdated',
      header: 'Last Updated',
      render: (r) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">{r.lastUpdated}</span>
      ),
    },
  ];

  const pipelineCols: TableColumn<AffectedPipelineImpact>[] = [
    {
      key: 'pipelineName',
      header: 'Pipeline',
      render: (r) => (
        <span className="text-xs font-semibold text-[var(--text-primary)]">{r.pipelineName}</span>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (r) => <span className="font-mono text-xs text-[var(--text-secondary)]">{r.source}</span>,
    },
    {
      key: 'target',
      header: 'Target',
      render: (r) => <span className="font-mono text-xs text-[var(--text-secondary)]">{r.target}</span>,
    },
    {
      key: 'currentStatus',
      header: 'Current Status',
      render: (r) => (
        <StatusBadge status={STATUS_TO_VARIANT[r.currentStatus]} label={r.currentStatus} />
      ),
    },
    {
      key: 'impactReason',
      header: 'Impact Reason',
      render: (r) => <span className="text-xs text-[var(--text-primary)]">{r.impactReason}</span>,
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (r) => (
        <StatusBadge
          status={r.severity === 'Critical' ? 'critical' : 'warning'}
          label={r.severity}
        />
      ),
    },
  ];

  const consumerCols: TableColumn<AffectedConsumerImpact>[] = [
    {
      key: 'consumerName',
      header: 'Consumer',
      render: (r) => (
        <span className="text-xs font-semibold text-[var(--text-primary)]">{r.consumerName}</span>
      ),
    },
    {
      key: 'dependentDataset',
      header: 'Dependent Dataset',
      render: (r) => (
        <span className="font-mono text-xs text-[var(--accent-primary)]">{r.dependentDataset}</span>
      ),
    },
    {
      key: 'businessPurpose',
      header: 'Business Purpose',
      render: (r) => <span className="text-xs text-[var(--text-secondary)]">{r.businessPurpose}</span>,
    },
    {
      key: 'potentialImpact',
      header: 'Potential Impact',
      render: (r) => <span className="text-xs text-[var(--text-primary)]">{r.potentialImpact}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusBadge status={STATUS_TO_VARIANT[r.status]} label={r.status} />
      ),
    },
  ];

  return (
    <div className="space-y-6 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
              {result.id}
            </span>
            <StatusBadge
              status={result.severity === 'Critical' ? 'critical' : 'warning'}
              label={`${result.severity} Impact`}
            />
          </div>
          <h3 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
            Impact Analysis Results — {result.targetLabel}
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">{result.issueSummary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => onExportReport(result)}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Impact Report</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewLineageNode(result.targetNodeId)}
          >
            <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Lineage</span>
          </Button>
          <Button variant="destructive" size="sm" onClick={() => onCreateIncident(result)}>
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Create Incident</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={onCloseAnalysis}>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Close</span>
          </Button>
        </div>
      </div>

      {/* 6 Required KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
        <div className="rounded border border-[var(--border-subtle)] p-3">
          <div className="text-[var(--text-muted)]">Directly Affected Datasets</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[var(--status-error)]">
            {result.directlyAffectedCount}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-3">
          <div className="text-[var(--text-muted)]">Indirectly Affected Datasets</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[var(--status-warning)]">
            {result.indirectlyAffectedCount}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-3">
          <div className="text-[var(--text-muted)]">Affected Pipelines</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
            {result.affectedPipelinesCount}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-3">
          <div className="text-[var(--text-muted)]">Affected Business Consumers</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[var(--accent-primary)]">
            {result.affectedConsumersCount}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-3">
          <div className="text-[var(--text-muted)]">Total Dependency Depth</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
            {result.totalDependencyDepth} hops
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-3">
          <div className="text-[var(--text-muted)]">Impact Severity</div>
          <div className="mt-1.5">
            <StatusBadge
              status={result.severity === 'Critical' ? 'critical' : 'warning'}
              label={result.severity}
            />
          </div>
        </div>
      </div>

      {/* Dependency Chain + Notes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
        <div className="rounded-lg border border-[var(--border-subtle)] p-3.5">
          <div className="mb-2 font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Propagated Dependency Chain
          </div>
          <div className="flex flex-wrap items-center gap-1 font-mono text-[11px] text-[var(--text-primary)]">
            {result.dependencyChain.map((lbl, idx) => (
              <span key={`${lbl}-${idx}`} className="inline-flex items-center gap-1">
                <span className={idx === 0 ? 'font-semibold text-[var(--status-error)]' : ''}>
                  {lbl}
                </span>
                {idx < result.dependencyChain.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
                )}
              </span>
            ))}
          </div>
          <div className="mt-3 space-y-1 text-[var(--text-secondary)]">
            {result.schemaCompatibilityNotes.map((note) => (
              <div key={note}>• {note}</div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] p-3.5">
          <div className="mb-2 font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Recommended Investigation Steps
          </div>
          <ul className="list-disc space-y-1 pl-4 text-[var(--text-primary)]">
            {result.recommendedSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Highlighted Impact Graph */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[var(--text-primary)]">
            Highlighted Impact Propagation Graph
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status="critical" label="Critical Impact" />
            <StatusBadge status="warning" label="Warning Impact" />
            <StatusBadge status="neutral" label="Unaffected" />
          </div>
        </div>
        <LineageGraph
          nodes={nodes}
          edges={edges}
          selectedNodeId={result.targetNodeId}
          highlightMode="downstream"
          impactResult={result}
          onSelectNode={() => undefined}
          onChangeHighlightMode={() => undefined}
          compactHeightClass="h-[380px]"
        />
      </div>

      {/* Separate Affected Sections */}
      <div className="space-y-5">
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            Affected Datasets ({result.affectedDatasets.length})
          </h4>
          <DataTable
            columns={datasetCols}
            data={result.affectedDatasets}
            rowKey={(r) => r.nodeId}
            emptyTitle="No downstream datasets affected"
          />
        </div>

        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            Affected Pipelines ({result.affectedPipelines.length})
          </h4>
          <DataTable
            columns={pipelineCols}
            data={result.affectedPipelines}
            rowKey={(r) => r.nodeId}
            emptyTitle="No downstream pipelines affected"
          />
        </div>

        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            Affected Business Consumers ({result.affectedConsumers.length})
          </h4>
          <DataTable
            columns={consumerCols}
            data={result.affectedConsumers}
            rowKey={(r) => r.nodeId}
            emptyTitle="No business consumers affected"
          />
        </div>
      </div>
    </div>
  );
}
