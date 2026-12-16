import { useMemo, useState } from 'react';
import { ArrowRight, Columns3, Sparkles } from 'lucide-react';
import { FilterDropdown, StatusBadge } from '@/src/components/common';
import type { ColumnLineageMapping, FilterOption } from '@/src/types';

interface ColumnLineageProps {
  mappings: ColumnLineageMapping[];
}

export function ColumnLineage({ mappings }: ColumnLineageProps) {
  const [selectedId, setSelectedId] = useState<string>(mappings[0]?.id ?? '');

  const activeMapping = useMemo(
    () => mappings.find((m) => m.id === selectedId) ?? mappings[0],
    [mappings, selectedId]
  );

  const options: FilterOption[] = mappings.map((m) => ({
    value: m.id,
    label: `${m.sourceDatasetName}.${m.sourceColumn} → ${m.targetDatasetName}.${m.targetColumn}`,
  }));

  if (!activeMapping) return null;

  return (
    <section aria-labelledby="dl-column-lineage-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dl-column-lineage-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Column-Level Data Lineage
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Trace attribute transformations across Bronze, Silver, Gold, and downstream BI consumers using simulated transformation metadata.
          </p>
        </div>

        <FilterDropdown
          label="Column Path"
          options={options}
          selectedValue={activeMapping.id}
          onSelect={setSelectedId}
        />
      </div>

      {/* Horizontal Column Lineage Flow */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 text-xs">
          <div className="flex items-center gap-2">
            <Columns3 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              {activeMapping.sourceDatasetName}.{activeMapping.sourceColumn}
            </span>
          </div>
          <StatusBadge status="info" label={activeMapping.transformType} />
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-4">
          {activeMapping.steps.map((step, idx) => (
            <div key={`${step.datasetId}-${step.columnName}`} className="relative flex items-stretch gap-2">
              <div className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {step.layer} Layer
                  </span>
                  <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-primary)]">
                    {step.dataType}
                  </span>
                </div>

                <div className="mt-1.5 font-mono text-xs font-semibold text-[var(--text-primary)]">
                  {step.datasetName}
                </div>
                <div className="font-mono text-xs text-[var(--accent-primary)]">
                  .{step.columnName}
                </div>

                {step.transformType && (
                  <div className="mt-2 inline-flex items-center gap-1 rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-primary)]">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>{step.transformType}</span>
                  </div>
                )}

                <ul className="mt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
                  {step.transformationRules.map((rule) => (
                    <li key={rule}>• {rule}</li>
                  ))}
                </ul>
              </div>

              {idx < activeMapping.steps.length - 1 && (
                <div className="hidden items-center text-[var(--text-muted)] lg:flex" aria-hidden="true">
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {/* Downstream Consumers Card */}
          <div className="flex items-stretch gap-2">
            <div className="hidden items-center text-[var(--text-muted)] lg:flex" aria-hidden="true">
              <ArrowRight className="h-4 w-4" />
            </div>
            <div className="flex-1 rounded-lg border border-emerald-500/40 bg-[var(--bg-surface-elevated)]/40 p-3.5 text-xs">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                Business Consumers
              </div>
              <div className="mt-2 space-y-1.5">
                {activeMapping.downstreamConsumers.map((consumer) => (
                  <div
                    key={consumer}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-medium text-[var(--text-primary)]"
                  >
                    {consumer}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
