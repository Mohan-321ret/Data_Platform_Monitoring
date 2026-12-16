import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import {
  ReusableModal,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type {
  CreateInvestigationInput,
  IncidentRecord,
  InvestigationCase,
  RCAIssueType,
  StatusVariant,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface InvestigationWorkspaceProps {
  investigations: InvestigationCase[];
  incidents: IncidentRecord[];
  selectedId: string;
  onSelectInvestigation: (id: string) => void;
  onCreateInvestigation: (input: CreateInvestigationInput) => Promise<void>;
}

const ISSUE_TYPES: RCAIssueType[] = [
  'Pipeline failure',
  'Resource bottleneck',
  'Data quality failure',
  'Schema drift event',
  'ML anomaly',
  'Predictive failure alert',
  'Manual dataset/pipeline',
];

const PIPELINE_OPTIONS = [
  'Customer Silver Transformation',
  'Customer Bronze Ingestion',
  'Inventory Synchronization',
  'Sales Bronze Ingestion',
  'Sales Gold Aggregation',
  'Order Fulfillment Telemetry',
  'Financial Reporting ETL',
];

const DATASET_OPTIONS = [
  'customer_raw',
  'customer_cleaned',
  'customer_360',
  'inventory_raw',
  'sales_raw',
  'fulfillment_events_silver',
];

const RESOURCE_OPTIONS = [
  'spark-worker-pool-04 (Memory)',
  'erp-kafka-stream-02',
  'db-conn-pool-sales',
  'bronze-logistics-io-01',
  'dq-validator-pool-01',
];

const STATUS_VARIANT: Record<InvestigationCase['status'], StatusVariant> = {
  Completed: 'healthy',
  Running: 'info',
  'Pending Review': 'warning',
};

export function InvestigationWorkspace({
  investigations,
  incidents,
  selectedId,
  onSelectInvestigation,
  onCreateInvestigation,
}: InvestigationWorkspaceProps) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [issueType, setIssueType] = useState<RCAIssueType>('Pipeline failure');
  const [relatedPipeline, setRelatedPipeline] = useState(PIPELINE_OPTIONS[0]);
  const [relatedDataset, setRelatedDataset] = useState(DATASET_OPTIONS[0]);
  const [relatedResource, setRelatedResource] = useState(RESOURCE_OPTIONS[0]);
  const [incidentReference, setIncidentReference] = useState(
    incidents[0]?.id ?? 'INC-1024'
  );
  const [description, setDescription] = useState('');
  const [timeRange, setTimeRange] = useState('Last 2 hours');

  const q = search.trim().toLowerCase();
  const filtered = investigations.filter(
    (inv) =>
      !q ||
      inv.id.toLowerCase().includes(q) ||
      inv.incidentId.toLowerCase().includes(q) ||
      inv.name.toLowerCase().includes(q) ||
      inv.relatedPipeline.toLowerCase().includes(q) ||
      inv.relatedDataset.toLowerCase().includes(q)
  );

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreateInvestigation({
        name:
          name.trim() || `${relatedPipeline} (${issueType}) Investigation`,
        issueType,
        relatedPipeline,
        relatedDataset,
        relatedResource,
        incidentReference,
        description,
        timeRange,
      });
      setModalOpen(false);
      setName('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <Search className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Investigation Queue ({investigations.length})</span>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Investigate Issue</span>
        </Button>
      </div>

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search incident, pipeline, or dataset..."
      />

      <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {filtered.map((inv) => {
          const active = inv.id === selectedId;
          return (
            <button
              key={inv.id}
              type="button"
              onClick={() => onSelectInvestigation(inv.id)}
              className={cn(
                'w-full p-3.5 text-left transition-colors cursor-pointer',
                active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-hover)]/60'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
                  {inv.incidentId} · {inv.id}
                </span>
                <StatusBadge status={STATUS_VARIANT[inv.status]} label={inv.status} />
              </div>
              <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                {inv.name}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <span>{inv.issueType}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{inv.relatedPipeline}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Investigation Configuration Panel Modal */}
      <ReusableModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Investigate Issue — Simulated RCA Configuration"
        description="Launch a simulated 9-stage root cause workflow across pipeline, resource, quality, and lineage signals."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={(e) => void handleStart(e)} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">
                Investigation Name
              </span>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Silver Pipeline Memory Spike"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">
                Issue Type
              </span>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as RCAIssueType)}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
              >
                {ISSUE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">
                Related Pipeline
              </span>
              <select
                value={relatedPipeline}
                onChange={(e) => setRelatedPipeline(e.target.value)}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
              >
                {PIPELINE_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">
                Related Dataset
              </span>
              <select
                value={relatedDataset}
                onChange={(e) => setRelatedDataset(e.target.value)}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
              >
                {DATASET_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">
                Related Resource
              </span>
              <select
                value={relatedResource}
                onChange={(e) => setRelatedResource(e.target.value)}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
              >
                {RESOURCE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">
                Incident Reference
              </span>
              <select
                value={incidentReference}
                onChange={(e) => setIncidentReference(e.target.value)}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
              >
                {incidents.map((inc) => (
                  <option key={inc.id} value={inc.id}>
                    {inc.id} — {inc.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">
              Time Range
            </span>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
            >
              <option value="Last 2 hours">Last 2 hours</option>
              <option value="Last 6 hours">Last 6 hours</option>
              <option value="Last 24 hours">Last 24 hours</option>
              <option value="Last 7 days">Last 7 days</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">
              Investigation Description
            </span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe observed failure symptoms, bottlenecks, or alerts..."
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
            />
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Starting...' : 'Start Investigation'}
            </Button>
          </div>
        </form>
      </ReusableModal>
    </div>
  );
}
