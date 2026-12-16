import {
  ArrowDownRight,
  ArrowUpLeft,
  GitFork,
  ShieldAlert,
  X,
} from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  DependencyTraversalResult,
  LineageNodeRecord,
  StatusVariant,
} from '@/src/types';

interface NodeDetailsPanelProps {
  node: LineageNodeRecord;
  upstream: DependencyTraversalResult;
  downstream: DependencyTraversalResult;
  onClose: () => void;
  onViewFullLineage: () => void;
  onViewUpstream: () => void;
  onViewDownstream: () => void;
  onAnalyzeImpact: (node: LineageNodeRecord) => void;
}

const STATUS_TO_VARIANT: Record<LineageNodeRecord['status'], StatusVariant> = {
  Healthy: 'healthy',
  Warning: 'warning',
  Critical: 'critical',
};

export function NodeDetailsPanel({
  node,
  upstream,
  downstream,
  onClose,
  onViewFullLineage,
  onViewUpstream,
  onViewDownstream,
  onAnalyzeImpact,
}: NodeDetailsPanelProps) {
  const { meta } = node;

  return (
    <aside
      aria-label={`Details for ${node.label}`}
      className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {node.layerLabel}
              </span>
              <StatusBadge status={STATUS_TO_VARIANT[node.status]} label={node.status} />
            </div>
            <h3 className="mt-1.5 text-sm font-semibold text-[var(--text-primary)] break-words">
              {node.label}
            </h3>
            <div className="font-mono text-[11px] text-[var(--text-muted)]">
              Domain: {node.domain} • ID: {node.id}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close node details"
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category-specific fields */}
        {meta.kind === 'source' && (
          <div className="space-y-2.5">
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Source Type</span>
              <span className="font-medium text-[var(--text-primary)]">{meta.sourceType}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Connection Status</span>
              <StatusBadge
                status={STATUS_TO_VARIANT[meta.connectionStatus]}
                label={meta.connectionStatus}
              />
            </div>
            <div className="border-b border-[var(--border-subtle)] pb-1.5">
              <div className="text-[var(--text-muted)]">Endpoint Placeholder</div>
              <div className="mt-0.5 break-all font-mono text-[11px] text-[var(--text-primary)]">
                {meta.endpointPlaceholder}
              </div>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Datasets</span>
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {meta.datasetCount}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Last Ingestion</span>
              <span className="font-mono text-[var(--text-secondary)]">
                {meta.lastIngestionTime}
              </span>
            </div>
            <div>
              <div className="mb-1 text-[var(--text-muted)]">Related Pipelines</div>
              <div className="flex flex-wrap gap-1">
                {meta.relatedPipelines.map((p) => (
                  <span
                    key={p}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {meta.kind === 'pipeline' && (
          <div className="space-y-2.5">
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Source Dataset</span>
              <span className="font-mono text-[var(--text-primary)]">{meta.sourceDataset}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Target Dataset</span>
              <span className="font-mono text-[var(--text-primary)]">{meta.targetDataset}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Schedule</span>
              <span className="text-[var(--text-primary)]">{meta.executionSchedule}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Last Execution</span>
              <span className="font-mono text-[var(--text-secondary)]">{meta.lastExecution}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Success Rate</span>
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {meta.successRatePct.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Avg Execution Time</span>
              <span className="font-mono text-[var(--text-primary)]">
                {meta.avgExecutionMin.toFixed(1)} min
              </span>
            </div>
            <div>
              <div className="mb-1 text-[var(--text-muted)]">
                Related Incidents ({meta.relatedIncidents.length})
              </div>
              {meta.relatedIncidents.length === 0 ? (
                <span className="text-[var(--text-muted)]">None</span>
              ) : (
                <ul className="space-y-1 font-mono text-[11px] text-[var(--status-error)]">
                  {meta.relatedIncidents.map((inc) => (
                    <li key={inc}>{inc}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {meta.kind === 'dataset' && (
          <div className="space-y-2.5">
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Medallion Layer</span>
              <span className="font-semibold text-[var(--text-primary)]">{meta.layer}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Source</span>
              <span className="text-right text-[var(--text-primary)]">{meta.source}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Record / Column Count</span>
              <span className="font-mono text-[var(--text-primary)]">
                {meta.recordCount.toLocaleString()} / {meta.columnCount} cols
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Data Quality Score</span>
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {meta.qualityScorePct.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Schema Version</span>
              <span className="font-mono text-[var(--accent-primary)]">{meta.schemaVersion}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Last Updated</span>
              <span className="font-mono text-[var(--text-secondary)]">{meta.lastUpdated}</span>
            </div>
          </div>
        )}

        {meta.kind === 'consumer' && (
          <div className="space-y-2.5">
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Consumer Type</span>
              <span className="font-medium text-[var(--text-primary)]">{meta.consumerType}</span>
            </div>
            <div className="flex justify-between gap-2 border-b border-[var(--border-subtle)] pb-1.5">
              <span className="text-[var(--text-muted)]">Last Refresh</span>
              <span className="font-mono text-[var(--text-secondary)]">{meta.lastRefresh}</span>
            </div>
            <div className="border-b border-[var(--border-subtle)] pb-1.5">
              <div className="text-[var(--text-muted)]">Connected Gold Datasets</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {meta.connectedGoldDatasets.map((ds) => (
                  <span
                    key={ds}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-primary)]"
                  >
                    {ds}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[var(--text-muted)]">Business Purpose</div>
              <p className="mt-0.5 text-[var(--text-primary)]">{meta.businessPurpose}</p>
            </div>
          </div>
        )}

        {/* Upstream & Downstream Dependency Counts */}
        <div className="grid grid-cols-2 gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2.5">
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Upstream Nodes</div>
            <div className="font-mono text-base font-semibold text-[var(--text-primary)]">
              {upstream.items.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Downstream Nodes</div>
            <div className="font-mono text-base font-semibold text-[var(--text-primary)]">
              {downstream.items.length}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3">
        <Button variant="outline" size="sm" onClick={onViewFullLineage}>
          <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Full Lineage</span>
        </Button>
        <Button variant="outline" size="sm" onClick={onViewUpstream}>
          <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Upstream</span>
        </Button>
        <Button variant="outline" size="sm" onClick={onViewDownstream}>
          <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Downstream</span>
        </Button>
        <Button size="sm" onClick={() => onAnalyzeImpact(node)}>
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Analyze Impact</span>
        </Button>
      </div>
    </aside>
  );
}
