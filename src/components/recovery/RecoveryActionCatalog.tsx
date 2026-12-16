import { useMemo, useState } from 'react';
import { BookOpen, PlusCircle } from 'lucide-react';
import { FilterDropdown, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FilterOption,
  IncidentRecord,
  RecoveryCatalogAction,
  RecoveryCatalogCategory,
  RecoveryRiskLevel,
  StatusVariant,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface RecoveryActionCatalogProps {
  catalog: RecoveryCatalogAction[];
  incidents: IncidentRecord[];
  onAssociateWithIncident: (
    catalogActionId: string,
    incidentId: string
  ) => Promise<void>;
}

const CATEGORIES: Array<'All' | RecoveryCatalogCategory> = [
  'All',
  'Pipeline Recovery',
  'Data Quality Recovery',
  'Schema Recovery',
  'Resource Optimization',
];

const RISK_VARIANT: Record<RecoveryRiskLevel, StatusVariant> = {
  Low: 'info',
  Medium: 'warning',
  High: 'critical',
};

export function RecoveryActionCatalog({
  catalog,
  incidents,
  onAssociateWithIncident,
}: RecoveryActionCatalogProps) {
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | RecoveryCatalogCategory
  >('All');
  const [targetIncidentId, setTargetIncidentId] = useState<string>(
    incidents[0]?.id ?? 'INC-1024'
  );
  const [addingId, setAddingId] = useState<string | null>(null);

  const incidentOptions: FilterOption[] = incidents.map((i) => ({
    value: i.id,
    label: `${i.id} — ${i.title}`,
  }));

  const filtered = useMemo(
    () =>
      catalog.filter((c) =>
        categoryFilter === 'All' ? true : c.category === categoryFilter
      ),
    [catalog, categoryFilter]
  );

  const handleAssociate = async (catId: string) => {
    setAddingId(catId);
    try {
      await onAssociateWithIncident(catId, targetIncidentId);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <section aria-labelledby="rec-catalog-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="rec-catalog-heading"
            className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
          >
            <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Recovery Action Catalog ({catalog.length} Playbooks)</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Simulated action definitions across Pipeline, Data Quality, Schema, and Resource Optimization. Associate any template with an incident to stage it for approval.
          </p>
        </div>

        <FilterDropdown
          label="Associate To"
          options={incidentOptions}
          selectedValue={targetIncidentId}
          onSelect={setTargetIncidentId}
        />
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={cn(
              'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
              categoryFilter === cat
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-medium text-[var(--accent-primary)]">
                  {item.category}
                </span>
                <StatusBadge
                  status={RISK_VARIANT[item.riskLevel]}
                  label={`${item.riskLevel} Risk`}
                />
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {item.name}
              </h3>
              <p className="text-[var(--text-secondary)]">{item.description}</p>

              <div className="space-y-1 border-t border-[var(--border-subtle)] pt-2 text-[11px]">
                <div className="text-[var(--text-muted)]">
                  Issues: {item.applicableIssueTypes.join(', ')}
                </div>
                <div className="text-[var(--text-secondary)]">
                  Expected: {item.expectedResult}
                </div>
                <div className="font-mono text-[var(--text-muted)]">
                  {item.requiresApproval ? 'Requires Approval' : 'Low-Risk Auto-Ready'} · Est.{' '}
                  {item.estimatedDuration}
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              disabled={addingId === item.id}
              onClick={() => void handleAssociate(item.id)}
            >
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {addingId === item.id
                  ? 'Staging...'
                  : `Add to ${targetIncidentId}`}
              </span>
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
