import { useMemo, useState } from 'react';
import { Eye, Info, ShieldAlert } from 'lucide-react';
import {
  DataTable,
  FilterDropdown,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  AIRiskLevel,
  FilterOption,
  PipelinePredictionRecord,
  StatusVariant,
  TableColumn,
} from '@/src/types';
import { ExplainableAI } from './ExplainableAI';
import { PredictionDetails } from './PredictionDetails';

interface PipelineFailurePredictionProps {
  predictions: PipelinePredictionRecord[];
  onCreateRecommendationTicket?: (pipelineName: string) => void;
}

const RISK_VARIANT: Record<AIRiskLevel, StatusVariant> = {
  Low: 'healthy',
  Medium: 'info',
  High: 'warning',
  Critical: 'critical',
};

export function PipelineFailurePrediction({
  predictions,
  onCreateRecommendationTicket,
}: PipelineFailurePredictionProps) {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'prob_desc' | 'prob_asc'>('prob_desc');
  const [selectedId, setSelectedId] = useState<string>(predictions[0]?.id ?? '');

  const riskOptions: FilterOption[] = [
    { value: 'all', label: 'All Risk Levels', count: predictions.length },
    { value: 'Critical', label: 'Critical (>80%)', count: predictions.filter((p) => p.riskLevel === 'Critical').length },
    { value: 'High', label: 'High (61–80%)', count: predictions.filter((p) => p.riskLevel === 'High').length },
    { value: 'Medium', label: 'Medium (31–60%)', count: predictions.filter((p) => p.riskLevel === 'Medium').length },
    { value: 'Low', label: 'Low (0–30%)', count: predictions.filter((p) => p.riskLevel === 'Low').length },
  ];

  const filteredPredictions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return predictions
      .filter((p) => {
        if (riskFilter !== 'all' && p.riskLevel !== riskFilter) return false;
        if (!q) return true;
        return (
          p.pipelineName.toLowerCase().includes(q) ||
          p.mainRiskSignal.toLowerCase().includes(q) ||
          p.layer.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        sortOrder === 'prob_desc'
          ? b.failureProbabilityPct - a.failureProbabilityPct
          : a.failureProbabilityPct - b.failureProbabilityPct
      );
  }, [predictions, search, riskFilter, sortOrder]);

  const selectedPrediction = useMemo(
    () => predictions.find((p) => p.id === selectedId) ?? filteredPredictions[0] ?? predictions[0],
    [predictions, filteredPredictions, selectedId]
  );

  const columns: TableColumn<PipelinePredictionRecord>[] = [
    {
      key: 'pipelineName',
      header: 'Pipeline',
      sortable: true,
      sortAccessor: (row) => row.pipelineName,
      render: (row) => (
        <div>
          <div className="font-semibold text-xs text-[var(--text-primary)]">
            {row.pipelineName}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {row.layer} Layer · {row.owner}
          </div>
        </div>
      ),
    },
    {
      key: 'failureProbabilityPct',
      header: 'Failure Probability',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.failureProbabilityPct,
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
            <div
              className="h-full rounded-full"
              style={{
                width: `${row.failureProbabilityPct}%`,
                backgroundColor:
                  row.failureProbabilityPct > 80
                    ? 'var(--status-error)'
                    : row.failureProbabilityPct > 60
                    ? 'var(--status-warning)'
                    : row.failureProbabilityPct > 30
                    ? 'var(--accent-primary)'
                    : 'var(--status-success)',
              }}
            />
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
            {row.failureProbabilityPct}%
          </span>
        </div>
      ),
    },
    {
      key: 'confidencePct',
      header: 'Simulated Confidence',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.confidencePct,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {row.confidencePct}%
        </span>
      ),
    },
    {
      key: 'riskLevel',
      header: 'Risk Level',
      sortable: true,
      sortAccessor: (row) => row.riskLevel,
      render: (row) => (
        <StatusBadge status={RISK_VARIANT[row.riskLevel]} label={row.riskLevel} />
      ),
    },
    {
      key: 'predictedDurationMin',
      header: 'Predicted Duration',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.predictedDurationMin,
      render: (row) => (
        <div className="text-right font-mono text-xs tabular-nums">
          <span className="font-medium text-[var(--text-primary)]">
            {row.predictedDurationMin} min
          </span>
          <span className="block text-[11px] text-[var(--text-muted)]">
            avg {row.historicalAvgDurationMin} min
          </span>
        </div>
      ),
    },
    {
      key: 'mainRiskSignal',
      header: 'Main Risk Signal',
      render: (row) => (
        <span className="block max-w-[260px] text-xs text-[var(--text-secondary)]">
          {row.mainRiskSignal}
        </span>
      ),
    },
    {
      key: 'predictedAt',
      header: 'Predicted At',
      sortable: true,
      sortAccessor: (row) => row.predictedAt,
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
          {row.predictedAt}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <Button
          variant={selectedPrediction?.id === row.id ? 'default' : 'outline'}
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(row.id);
          }}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inspect Signals</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <section aria-labelledby="ai-pipeline-pred-heading" className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id="ai-pipeline-pred-heading"
              className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
            >
              <ShieldAlert className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Pipeline Failure Prediction (Simulated)</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Simulated failure probability estimates derived from historical execution duration, memory pressure, CPU utilization, and upstream freshness signals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
            <span>Thresholds:</span>
            <span>Low 0–30%</span>
            <span aria-hidden="true">·</span>
            <span>Medium 31–60%</span>
            <span aria-hidden="true">·</span>
            <span>High 61–80%</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--status-error)]">Critical &gt;80%</span>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>
            Simulated prediction telemetry: Failure probabilities and confidence intervals reflect mock classifier outputs prepared for future FastAPI model integration.
          </span>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search pipelines or signals..."
              className="w-64"
            />
            <FilterDropdown
              label="Risk"
              options={riskOptions}
              selectedValue={riskFilter}
              onSelect={setRiskFilter}
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--text-muted)]">Sort Probability:</span>
            <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-0.5">
              <button
                type="button"
                onClick={() => setSortOrder('prob_desc')}
                className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  sortOrder === 'prob_desc'
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Highest First
              </button>
              <button
                type="button"
                onClick={() => setSortOrder('prob_asc')}
                className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  sortOrder === 'prob_asc'
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Lowest First
              </button>
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredPredictions}
          rowKey={(row) => row.id}
          onRowClick={(row) => setSelectedId(row.id)}
          emptyTitle="No matching pipeline predictions"
          emptyDescription="Adjust your pipeline search or risk level filter."
        />
      </section>

      {selectedPrediction && (
        <div className="space-y-6">
          <PredictionDetails
            prediction={selectedPrediction}
            onStagePreventiveTicket={onCreateRecommendationTicket}
          />
          <ExplainableAI prediction={selectedPrediction} />
        </div>
      )}
    </div>
  );
}
