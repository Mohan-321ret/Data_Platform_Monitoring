import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  GitCompare,
  History,
  ShieldAlert,
} from 'lucide-react';
import { FilterDropdown, ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  DatasetSchemaIntelligence,
  FilterOption,
  SchemaChangeType,
  SchemaColumnDef,
  StatusVariant,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface SchemaComparisonProps {
  schemas: DatasetSchemaIntelligence[];
  selectedDatasetName?: string;
  onSelectDatasetName?: (name: string) => void;
  onOpenSimulator: (datasetName: string) => void;
  onAcknowledgeDatasetDrift: (datasetName: string) => Promise<void>;
  onMarkExpectedDatasetDrift: (datasetName: string) => Promise<void>;
  onCreateIncidentForDataset: (datasetName: string) => Promise<void>;
}

const CHANGE_BADGE_VARIANT: Record<SchemaChangeType, StatusVariant> = {
  'Column Added': 'info',
  'Column Removed': 'critical',
  'Data Type Changed': 'critical',
  'Column Renamed': 'warning',
  'Nullable Constraint Changed': 'warning',
  'Unexpected Column Change': 'critical',
};

export function SchemaComparison({
  schemas,
  selectedDatasetName,
  onSelectDatasetName,
  onOpenSimulator,
  onAcknowledgeDatasetDrift,
  onMarkExpectedDatasetDrift,
  onCreateIncidentForDataset,
}: SchemaComparisonProps) {
  const [localDataset, setLocalDataset] = useState(
    selectedDatasetName ?? schemas[0]?.datasetName ?? 'customer_raw'
  );
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  useEffect(() => {
    if (selectedDatasetName) {
      setLocalDataset(selectedDatasetName);
    }
  }, [selectedDatasetName]);

  const activeDataset = selectedDatasetName ?? localDataset;
  const schema =
    schemas.find((s) => s.datasetName === activeDataset) ?? schemas[0];

  const [compareFromVer, setCompareFromVer] = useState<string>('');
  const [compareToVer, setCompareToVer] = useState<string>('');

  useEffect(() => {
    if (schema) {
      setCompareFromVer(schema.previousVersion);
      setCompareToVer(schema.currentVersion);
    }
  }, [schema]);

  if (!schema) return null;

  const datasetOptions: FilterOption[] = schemas.map((s) => ({
    value: s.datasetName,
    label: `${s.datasetName} (${s.currentVersion})`,
  }));

  const handleDatasetChange = (name: string) => {
    setLocalDataset(name);
    onSelectDatasetName?.(name);
  };

  const fromSnapshot =
    schema.historyVersions.find((v) => v.version === compareFromVer)?.columns ??
    schema.previousColumns;
  const toSnapshot =
    schema.historyVersions.find((v) => v.version === compareToVer)?.columns ??
    schema.currentColumns;

  const renderColumnCard = (col: SchemaColumnDef, side: 'prev' | 'curr') => {
    const hasChange = side === 'curr' && Boolean(col.changeTag);
    return (
      <div
        key={`${side}-${col.name}`}
        className={cn(
          'flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-3.5 py-2.5 last:border-b-0',
          hasChange &&
            (col.changeTag === 'Data Type Changed' || col.changeTag === 'Column Removed'
              ? 'bg-[var(--status-error-soft)]/50'
              : 'bg-[var(--status-info-soft)]/50')
        )}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'font-mono text-xs font-semibold',
                col.changeTag === 'Column Removed'
                  ? 'line-through text-[var(--status-error)]'
                  : 'text-[var(--text-primary)]'
              )}
            >
              {col.name}
            </span>
            {col.previousName && (
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                (was {col.previousName})
              </span>
            )}
            {hasChange && col.changeTag && (
              <StatusBadge
                status={CHANGE_BADGE_VARIANT[col.changeTag]}
                label={col.changeTag}
              />
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{col.description}</p>
        </div>

        <div className="shrink-0 text-right font-mono text-[11px]">
          <div className="font-medium text-[var(--text-primary)]">
            {col.previousDataType && (
              <span className="mr-1.5 line-through text-[var(--text-muted)]">
                {col.previousDataType}
              </span>
            )}
            <span
              className={
                col.changeTag === 'Data Type Changed'
                  ? 'text-[var(--status-error)]'
                  : 'text-[var(--accent-primary)]'
              }
            >
              {col.dataType}
            </span>
          </div>
          <div className="text-[var(--text-muted)]">
            {col.nullable ? 'NULLABLE' : 'NOT NULL'}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section aria-labelledby="dq-schema-comparison-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dq-schema-comparison-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Schema Intelligence &amp; Drift Detection
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Compare schema contracts side-by-side to catch additive columns, breaking type changes, renames, and constraint shifts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterDropdown
            label="Dataset"
            options={datasetOptions}
            selectedValue={schema.datasetName}
            onSelect={handleDatasetChange}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setHistoryModalOpen(true)}
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Schema History ({schema.historyVersions.length})</span>
          </Button>
          <Button size="sm" onClick={() => onOpenSimulator(schema.datasetName)}>
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Simulate Schema Change</span>
          </Button>
        </div>
      </div>

      {/* Status & Actions Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <StatusBadge
            status={
              schema.driftStatus === 'Clean'
                ? 'healthy'
                : schema.driftSeverity === 'Critical'
                ? 'critical'
                : 'warning'
            }
            label={
              schema.driftStatus === 'Clean'
                ? 'Schema Clean'
                : `Drift Detected (${schema.driftSeverity})`
            }
          />
          <span className="font-mono text-[var(--text-secondary)]">
            {schema.datasetName} • {schema.layer} Layer • Scanned {schema.lastScannedAt}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {schema.historyVersions.length > 1 && (
            <div className="flex items-center gap-1.5 text-xs">
              <GitCompare className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              <select
                aria-label="Compare from version"
                value={compareFromVer}
                onChange={(e) => setCompareFromVer(e.target.value)}
                className="h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 font-mono text-xs text-[var(--text-primary)]"
              >
                {schema.historyVersions.map((v) => (
                  <option key={`from-${v.version}`} value={v.version}>
                    {v.version}
                  </option>
                ))}
              </select>
              <span className="text-[var(--text-muted)]">vs</span>
              <select
                aria-label="Compare to version"
                value={compareToVer}
                onChange={(e) => setCompareToVer(e.target.value)}
                className="h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 font-mono text-xs text-[var(--text-primary)]"
              >
                {schema.historyVersions.map((v) => (
                  <option key={`to-${v.version}`} value={v.version}>
                    {v.version}
                  </option>
                ))}
              </select>
            </div>
          )}

          {schema.driftStatus === 'Drift Detected' && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void onAcknowledgeDatasetDrift(schema.datasetName)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Acknowledge</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void onMarkExpectedDatasetDrift(schema.datasetName)}
              >
                <span>Mark Expected</span>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => void onCreateIncidentForDataset(schema.datasetName)}
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Create Incident (Simulated)</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Side-by-Side Schema Comparison */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 px-3.5 py-2.5">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Previous Schema ({compareFromVer || schema.previousVersion})
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {fromSnapshot.length} columns
            </span>
          </div>
          <div>{fromSnapshot.map((col) => renderColumnCard(col, 'prev'))}</div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 px-3.5 py-2.5">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Current Schema ({compareToVer || schema.currentVersion})
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {toSnapshot.length} columns
            </span>
          </div>
          <div>{toSnapshot.map((col) => renderColumnCard(col, 'curr'))}</div>
        </div>
      </div>

      <ReusableModal
        open={historyModalOpen}
        onOpenChange={setHistoryModalOpen}
        title={`Schema Version History: ${schema.datasetName}`}
        description="Chronological contract snapshots recorded in the current workspace."
        maxWidthClass="max-w-2xl"
        footer={
          <Button size="sm" onClick={() => setHistoryModalOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-3">
          {schema.historyVersions.map((ver) => (
            <div
              key={ver.version}
              className="rounded-lg border border-[var(--border-subtle)] p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-[var(--accent-primary)]">
                    {ver.version}
                  </span>
                  <span className="text-[var(--text-muted)]">{ver.capturedAt}</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {ver.columns.length} columns
                </span>
              </div>
              <p className="mt-1 text-[var(--text-primary)]">{ver.note}</p>
            </div>
          ))}
        </div>
      </ReusableModal>

      {schema.driftStatus === 'Drift Detected' && (
        <div className="flex items-start gap-2.5 rounded-lg border border-[var(--status-warning)]/40 bg-[var(--status-warning-soft)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]"
            aria-hidden="true"
          />
          <span>
            Drift comparison highlights schema differences between{' '}
            <span className="font-mono font-semibold">{schema.previousVersion}</span> and{' '}
            <span className="font-mono font-semibold">{schema.currentVersion}</span>. Use the
            actions above to acknowledge, mark expected, or open a simulated incident.
          </span>
        </div>
      )}
    </section>
  );
}
