import { useState } from 'react';
import { BarChart3, RefreshCw } from 'lucide-react';
import {
  DataTable,
  ReusableModal,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  AdaptiveMLModel,
  MLModelStatus,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface ModelRegistryPanelProps {
  models: AdaptiveMLModel[];
  onRetrainModel: (modelId: string) => Promise<void>;
}

const MODEL_STATUS_VARIANT: Record<MLModelStatus, StatusVariant> = {
  Nominal: 'healthy',
  'Drift Warning': 'warning',
  Retraining: 'info',
};

export function ModelRegistryPanel({
  models,
  onRetrainModel,
}: ModelRegistryPanelProps) {
  const [retrainingId, setRetrainingId] = useState<string | null>(null);
  const [inspectModel, setInspectModel] = useState<AdaptiveMLModel | null>(null);

  const handleRetrain = async (id: string) => {
    setRetrainingId(id);
    try {
      await onRetrainModel(id);
    } finally {
      setRetrainingId(null);
    }
  };

  const columns: TableColumn<AdaptiveMLModel>[] = [
    {
      key: 'name',
      header: 'Model Name & Family',
      sortable: true,
      sortAccessor: (row) => row.name,
      render: (row) => (
        <div>
          <div className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {row.name}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {row.family} · {row.targetDomain}
          </div>
        </div>
      ),
    },
    {
      key: 'precisionPct',
      header: 'Precision / Recall',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.precisionPct,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
          {row.precisionPct.toFixed(1)}% / {row.recallPct.toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'driftPsi',
      header: 'Drift (PSI)',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.driftPsi,
      render: (row) => (
        <span
          className={`font-mono text-xs font-semibold tabular-nums ${
            row.driftPsi >= 0.2
              ? 'text-[var(--status-warning)]'
              : 'text-[var(--status-success)]'
          }`}
        >
          {row.driftPsi.toFixed(2)}
        </span>
      ),
    },
    {
      key: 'predictionsServed24h',
      header: '24h Inferences',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.predictionsServed24h,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          {row.predictionsServed24h.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'lastRetrained',
      header: 'Last Retrained',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {row.lastRetrained}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge status={MODEL_STATUS_VARIANT[row.status]} label={row.status} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setInspectModel(row)}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Features</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={retrainingId === row.id}
            onClick={() => void handleRetrain(row.id)}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${retrainingId === row.id ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{retrainingId === row.id ? 'Training...' : 'Retrain'}</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="ai-models-heading" className="space-y-4">
      <div>
        <h2
          id="ai-models-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Adaptive ML Model Registry &amp; Drift Control
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Monitor model Population Stability Index (PSI), validation metrics, and trigger simulated incremental retraining on drifted models.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={models}
        rowKey={(row) => row.id}
        emptyTitle="No registered ML models"
        emptyDescription="Adaptive models will appear once registered."
      />

      <ReusableModal
        open={Boolean(inspectModel)}
        onOpenChange={(open) => {
          if (!open) setInspectModel(null);
        }}
        title={inspectModel ? `${inspectModel.name} — Feature Weights` : 'Model Features'}
        description={
          inspectModel
            ? `${inspectModel.family} · ${inspectModel.trainingWindow}`
            : undefined
        }
        footer={
          inspectModel && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  const id = inspectModel.id;
                  setInspectModel(null);
                  void handleRetrain(id);
                }}
              >
                Trigger Simulated Retrain
              </Button>
              <Button onClick={() => setInspectModel(null)}>Close</Button>
            </div>
          )
        }
      >
        {inspectModel && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">F1 Score</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                  {inspectModel.f1Score.toFixed(2)}
                </div>
              </div>
              <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">Drift PSI</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                  {inspectModel.driftPsi.toFixed(2)}
                </div>
              </div>
              <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">24h Predictions</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
                  {inspectModel.predictionsServed24h.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-md border border-[var(--border-subtle)] p-3">
              <div className="font-semibold text-[var(--text-primary)]">
                SHAP Feature Importance Distribution
              </div>
              {inspectModel.featureWeights.map((fw) => (
                <div key={fw.feature} className="space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[var(--text-secondary)]">{fw.feature}</span>
                    <span className="text-[var(--text-primary)]">
                      {fw.weightPct}% ({fw.currentValue})
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                    <div
                      className="h-full bg-[var(--accent-primary)]"
                      style={{ width: `${fw.weightPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
