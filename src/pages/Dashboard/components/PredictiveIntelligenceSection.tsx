import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BrainCircuit } from 'lucide-react';
import { ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import type { PredictiveInsight } from '@/src/types';

interface PredictiveIntelligenceSectionProps {
  predictions: PredictiveInsight[];
}

export function PredictiveIntelligenceSection({
  predictions,
}: PredictiveIntelligenceSectionProps) {
  const navigate = useNavigate();
  const [selectedPrediction, setSelectedPrediction] =
    useState<PredictiveInsight | null>(null);

  return (
    <section aria-labelledby="predictive-intelligence-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <BrainCircuit className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2
            id="predictive-intelligence-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Predictive Intelligence
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Simulated ML Forecasts
          </span>
        </div>
        <Button variant="ghost" size="sm" onClick={() => navigate('/ai-intelligence')}>
          <span>Open AI Intelligence Center</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {predictions.map((item) => (
          <Card
            key={item.id}
            className="flex flex-col justify-between p-5 transition-colors hover:border-[var(--border-strong)]"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--accent-primary)]">
                  {item.category}
                </span>
                <StatusBadge
                  status={item.riskVariant}
                  label={item.confidenceLabel}
                />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {item.headline}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.summary}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
              <div className="flex items-center gap-2 text-[var(--text-muted)] min-w-0">
                <span className="truncate font-medium text-[var(--text-secondary)]">
                  {item.affectedAsset}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums whitespace-nowrap">
                  {item.predictedAt}
                </span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedPrediction(item)}
              >
                View analysis
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Simulated ML Prediction Analysis Modal */}
      <ReusableModal
        open={Boolean(selectedPrediction)}
        onOpenChange={(open) => {
          if (!open) setSelectedPrediction(null);
        }}
        title={selectedPrediction?.category ?? 'Prediction Analysis'}
        description={
          selectedPrediction
            ? `${selectedPrediction.modelName} · Generated at ${selectedPrediction.predictedAt}`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedPrediction(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setSelectedPrediction(null);
                navigate('/ai-intelligence');
              }}
            >
              Open AI Intelligence Center
            </Button>
          </>
        }
      >
        {selectedPrediction && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <span className="text-xs font-medium text-[var(--text-primary)]">
                {selectedPrediction.affectedAsset}
              </span>
              <StatusBadge
                status={selectedPrediction.riskVariant}
                label={selectedPrediction.confidenceLabel}
              />
            </div>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {selectedPrediction.summary}
            </p>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                Top Contributing Signals (Simulated)
              </div>
              <ul className="space-y-1.5">
                {selectedPrediction.contributingFactors.map((factor) => (
                  <li
                    key={factor}
                    className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="mb-1 block text-[var(--text-primary)]">
                Recommended Mitigation
              </strong>
              {selectedPrediction.recommendedAction}
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
