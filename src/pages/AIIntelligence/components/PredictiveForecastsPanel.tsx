import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  GitFork,
  ShieldAlert,
} from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FilterOption,
  PredictionStatus,
  PredictiveForecastRecord,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface PredictiveForecastsPanelProps {
  predictions: PredictiveForecastRecord[];
  onUpdateStatus: (id: string, status: PredictionStatus) => Promise<void>;
  onNavigateRoute: (path: string, incidentId?: string) => void;
}

const STATUS_TO_VARIANT: Record<PredictionStatus, StatusVariant> = {
  Active: 'critical',
  Acknowledged: 'warning',
  Mitigated: 'healthy',
};

export function PredictiveForecastsPanel({
  predictions,
  onUpdateStatus,
  onNavigateRoute,
}: PredictiveForecastsPanelProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string>(predictions[0]?.id ?? '');

  const categoryOptions: FilterOption[] = useMemo(() => {
    const cats = Array.from(new Set(predictions.map((p) => p.category)));
    return [
      { value: 'all', label: 'All Categories', count: predictions.length },
      ...cats.map((c) => ({
        value: c,
        label: c,
        count: predictions.filter((p) => p.category === c).length,
      })),
    ];
  }, [predictions]);

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All Statuses', count: predictions.length },
    { value: 'Active', label: 'Active', count: predictions.filter((p) => p.status === 'Active').length },
    { value: 'Acknowledged', label: 'Acknowledged', count: predictions.filter((p) => p.status === 'Acknowledged').length },
    { value: 'Mitigated', label: 'Mitigated', count: predictions.filter((p) => p.status === 'Mitigated').length },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return predictions.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.headline.toLowerCase().includes(q) ||
        p.affectedAsset.toLowerCase().includes(q) ||
        p.modelName.toLowerCase().includes(q)
      );
    });
  }, [predictions, search, categoryFilter, statusFilter]);

  const activeForecast = useMemo(
    () => predictions.find((p) => p.id === selectedId) ?? filtered[0] ?? predictions[0],
    [predictions, filtered, selectedId]
  );

  const columns: TableColumn<PredictiveForecastRecord>[] = [
    {
      key: 'headline',
      header: 'Forecast & Asset',
      sortable: true,
      sortAccessor: (row) => row.headline,
      render: (row) => (
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">
            {row.headline}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {row.affectedAsset} · {row.category}
          </div>
        </div>
      ),
    },
    {
      key: 'confidencePct',
      header: 'Confidence',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.confidencePct,
      render: (row) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
          {row.confidencePct}%
        </span>
      ),
    },
    {
      key: 'horizonWindow',
      header: 'Window',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {row.horizonWindow}
        </span>
      ),
    },
    {
      key: 'modelName',
      header: 'Model',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--accent-primary)]">
          {row.modelName}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={STATUS_TO_VARIANT[row.status]} label={row.status} />
      ),
    },
  ];

  return (
    <section aria-labelledby="ai-forecasts-heading" className="space-y-4">
      <div>
        <h2
          id="ai-forecasts-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Predictive Failure &amp; Capacity Forecasts
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Select any prediction to inspect feature attribution weights, contributing signals, and linked root cause workflows.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Filter forecasts by asset or model..."
            className="w-64"
          />
          <FilterDropdown
            label="Category"
            options={categoryOptions}
            selectedValue={categoryFilter}
            onSelect={setCategoryFilter}
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={setStatusFilter}
          />
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {filtered.length} forecasts
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <DataTable
            columns={columns}
            data={filtered}
            rowKey={(row) => row.id}
            onRowClick={(row) => setSelectedId(row.id)}
            emptyTitle="No predictive forecasts match"
            emptyDescription="Reset search or status filters to inspect active ML forecasts."
          />
        </div>

        {activeForecast && (
          <aside className="lg:col-span-5 flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">
                    {activeForecast.category} · {activeForecast.horizonWindow}
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                    {activeForecast.headline}
                  </h3>
                  <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">
                    {activeForecast.affectedAsset} · {activeForecast.modelName}
                  </div>
                </div>
                <StatusBadge
                  status={STATUS_TO_VARIANT[activeForecast.status]}
                  label={activeForecast.status}
                />
              </div>

              <p className="leading-relaxed text-[var(--text-secondary)]">
                {activeForecast.summary}
              </p>

              {/* Feature Attribution Breakdown */}
              <div className="space-y-2">
                <div className="font-semibold text-[var(--text-primary)]">
                  Top Feature Attributions
                </div>
                <div className="space-y-2">
                  {activeForecast.featureAttributions.map((feat) => (
                    <div key={feat.feature} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="truncate text-[var(--text-secondary)]">
                          {feat.feature}
                        </span>
                        <span className="shrink-0 tabular-nums text-[var(--text-primary)]">
                          {feat.currentValue} ({feat.weightPct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                        <div
                          className={
                            feat.direction === 'increases_risk'
                              ? 'h-full bg-[var(--status-error)]'
                              : 'h-full bg-[var(--status-success)]'
                          }
                          style={{ width: `${feat.weightPct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                <div className="font-semibold text-[var(--text-primary)]">
                  Contributing Signals
                </div>
                <ul className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                  {activeForecast.contributingFactors.map((factor) => (
                    <li key={factor}>• {factor}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
                <div className="font-semibold text-[var(--text-primary)]">
                  Recommended Preventive Action
                </div>
                <p className="mt-1 text-[var(--text-secondary)]">
                  {activeForecast.recommendedAction}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
              {activeForecast.status === 'Active' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void onUpdateStatus(activeForecast.id, 'Acknowledged')}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Acknowledge</span>
                </Button>
              )}
              {activeForecast.status !== 'Mitigated' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void onUpdateStatus(activeForecast.id, 'Mitigated')}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mark Mitigated</span>
                </Button>
              )}
              <Button
                size="sm"
                onClick={() =>
                  onNavigateRoute('/root-cause-analysis', activeForecast.correlatedIncidentId)
                }
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Investigate Root Cause</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigateRoute('/data-lineage')}
              >
                <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Lineage</span>
              </Button>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
