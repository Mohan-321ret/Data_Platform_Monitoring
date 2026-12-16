import { useEffect, useState } from 'react';
import { Columns3, History, Info, Table2 } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import type { MedallionDataset, StatusVariant } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { DatasetPreview } from './DatasetPreview';

export type DatasetDetailTab = 'metadata' | 'preview' | 'schema' | 'history';

interface DatasetDetailsProps {
  dataset: MedallionDataset | null;
  initialTab?: DatasetDetailTab;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const STATUS_VARIANT: Record<MedallionDataset['status'], StatusVariant> = {
  Active: 'healthy',
  Validating: 'info',
  Warning: 'warning',
  Failed: 'critical',
};

export function DatasetDetails({
  dataset,
  initialTab = 'metadata',
  open,
  onOpenChange,
}: DatasetDetailsProps) {
  const [activeTab, setActiveTab] = useState<DatasetDetailTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, dataset?.id]);

  if (!dataset) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2.5 pr-6">
            <DialogTitle className="font-mono text-lg">{dataset.name}</DialogTitle>
            <StatusBadge status={STATUS_VARIANT[dataset.status]} label={dataset.status} />
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {dataset.layer} Layer
            </span>
          </div>
          <DialogDescription>{dataset.description}</DialogDescription>
        </DialogHeader>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-y border-[var(--border-subtle)] py-2.5">
          {[
            { id: 'metadata' as const, label: 'Metadata & Overview', icon: Info },
            { id: 'preview' as const, label: 'Preview Records', icon: Table2 },
            { id: 'schema' as const, label: 'Schema Details', icon: Columns3 },
            { id: 'history' as const, label: 'Processing History', icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-[var(--bg-active)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        {activeTab === 'metadata' && (
          <div className="space-y-4 py-1">
            <dl className="grid grid-cols-2 gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[var(--text-muted)]">Medallion Layer</dt>
                <dd className="mt-0.5 font-semibold text-[var(--text-primary)]">
                  {dataset.layer}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Source System</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                  {dataset.sourceSystem}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Total Records</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                  {dataset.records.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Column Count</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                  {dataset.columnCount}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Storage Size</dt>
                <dd className="mt-0.5 font-mono font-medium text-[var(--text-primary)]">
                  {dataset.storageSize}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Data Quality Score</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[var(--status-success)]">
                  {dataset.qualityScore.toFixed(1)}%
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Created Date</dt>
                <dd className="mt-0.5 font-mono tabular-nums text-[var(--text-primary)]">
                  {dataset.createdAt}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Last Updated</dt>
                <dd className="mt-0.5 font-mono tabular-nums text-[var(--text-primary)]">
                  {dataset.lastUpdated}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Processing Status</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                  {dataset.status}
                </dd>
              </div>
            </dl>

            {dataset.layer === 'Silver' && (
              <div className="grid grid-cols-1 gap-3 rounded-lg border border-[var(--border-subtle)] p-4 text-xs sm:grid-cols-3">
                <div>
                  <div className="text-[var(--text-muted)]">Null Records Handled</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {dataset.nullsHandled?.toLocaleString() ?? 0}
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Duplicates Removed</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {dataset.duplicatesRemoved?.toLocaleString() ?? 0}
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">Validation Gate</div>
                  <div className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {dataset.validationStatus}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'preview' && <DatasetPreview dataset={dataset} />}

        {activeTab === 'schema' && (
          <div className="overflow-x-auto rounded-md border border-[var(--border-subtle)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
                  <th className="px-3 py-2 font-semibold text-[var(--text-secondary)]">
                    Column Name
                  </th>
                  <th className="px-3 py-2 font-semibold text-[var(--text-secondary)]">
                    Data Type
                  </th>
                  <th className="px-3 py-2 font-semibold text-[var(--text-secondary)]">
                    Nullable
                  </th>
                  <th className="px-3 py-2 font-semibold text-[var(--text-secondary)]">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {dataset.columns.map((col) => (
                  <tr key={col.name}>
                    <td className="px-3 py-2 font-mono font-medium text-[var(--text-primary)]">
                      {col.name}
                    </td>
                    <td className="px-3 py-2 font-mono text-[var(--accent-primary)]">
                      {col.dataType}
                    </td>
                    <td className="px-3 py-2 text-[var(--text-secondary)]">
                      {col.nullable ? 'Yes' : 'No'}
                    </td>
                    <td className="px-3 py-2 text-[var(--text-secondary)]">
                      {col.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="divide-y divide-[var(--border-subtle)] rounded-md border border-[var(--border-subtle)]">
            {dataset.processingHistory.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
              >
                <div>
                  <div className="font-medium text-[var(--text-primary)]">
                    {item.pipelineName}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-muted)]">
                    {item.timestamp} · {item.recordsAffected.toLocaleString()} records · {item.duration}
                  </div>
                </div>
                <StatusBadge
                  status={item.status === 'Success' ? 'healthy' : 'critical'}
                  label={item.status}
                />
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
