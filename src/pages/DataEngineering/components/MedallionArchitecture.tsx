import { ArrowRight, BarChart3, Layers, Server } from 'lucide-react';
import { Card } from '@/src/components/ui/card';
import { ENGINEERING_OVERVIEW_BASELINES } from '@/src/mock-data/dataEngineering';
import type { MedallionDataset, MedallionLayer } from '@/src/types';
import { LayerCard } from './LayerCard';

interface MedallionArchitectureProps {
  datasets: MedallionDataset[];
  onExploreLayer: (layer: MedallionLayer) => void;
  onSelectDataset: (dataset: MedallionDataset) => void;
}

const FLOW_STAGES = [
  { label: 'Source Systems', sub: 'Databases, APIs, Files', icon: Server },
  { label: 'Bronze', sub: 'Raw Ingestion', layer: 'Bronze' as MedallionLayer },
  { label: 'Silver', sub: 'Cleaned & Validated', layer: 'Silver' as MedallionLayer },
  { label: 'Gold', sub: 'Business Marts', layer: 'Gold' as MedallionLayer },
  { label: 'Business Consumption', sub: 'BI, ML & Self-Healing', icon: BarChart3 },
];

export function MedallionArchitecture({
  datasets,
  onExploreLayer,
  onSelectDataset,
}: MedallionArchitectureProps) {
  const bronzeDatasets = datasets.filter((d) => d.layer === 'Bronze');
  const silverDatasets = datasets.filter((d) => d.layer === 'Silver');
  const goldDatasets = datasets.filter((d) => d.layer === 'Gold');

  return (
    <section aria-labelledby="medallion-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2
            id="medallion-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Medallion Architecture Pipeline Flow
          </h2>
        </div>
        <span className="text-xs text-[var(--text-muted)]">
          Click any layer or dataset card to inspect records and schema
        </span>
      </div>

      {/* Flow Strip: SOURCE SYSTEMS -> BRONZE -> SILVER -> GOLD -> BUSINESS CONSUMPTION */}
      <Card className="p-4">
        <div className="flex flex-col items-stretch justify-between gap-2 lg:flex-row lg:items-center">
          {FLOW_STAGES.map((stage, idx) => {
            const isLayer = Boolean(stage.layer);
            const StageIcon = stage.icon;
            return (
              <div
                key={stage.label}
                className="flex flex-1 flex-col items-center gap-2 lg:flex-row"
              >
                <button
                  type="button"
                  disabled={!isLayer}
                  onClick={() => stage.layer && onExploreLayer(stage.layer)}
                  className={`flex w-full items-center justify-center gap-2.5 rounded-md border px-3 py-2.5 text-left transition-colors ${
                    isLayer
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface-elevated)]/60 hover:border-[var(--accent-primary)] cursor-pointer'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/25 cursor-default'
                  }`}
                >
                  {StageIcon && (
                    <StageIcon
                      className="h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  )}
                  <div className="text-center lg:text-left">
                    <div className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
                      {stage.label}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                      {stage.sub}
                    </div>
                  </div>
                </button>
                {idx < FLOW_STAGES.length - 1 && (
                  <ArrowRight
                    className="h-4 w-4 shrink-0 rotate-90 text-[var(--text-muted)] lg:rotate-0"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Three Distinct Layer Sections */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <LayerCard
          layer="Bronze"
          title="Bronze Layer — Raw Data"
          purpose="Store ingested operational and streaming data in its immutable original form with full CDC audit metadata."
          datasets={bronzeDatasets}
          totalLayerCount={ENGINEERING_OVERVIEW_BASELINES.bronzeDatasets}
          onExploreLayer={onExploreLayer}
          onSelectDataset={onSelectDataset}
        />
        <LayerCard
          layer="Silver"
          title="Silver Layer — Cleaned Data"
          purpose="Clean, deduplicate, standardize types, and validate schema contracts on Bronze datasets before downstream joins."
          datasets={silverDatasets}
          totalLayerCount={ENGINEERING_OVERVIEW_BASELINES.silverDatasets}
          onExploreLayer={onExploreLayer}
          onSelectDataset={onSelectDataset}
        />
        <LayerCard
          layer="Gold"
          title="Gold Layer — Business-Ready Data"
          purpose="Deliver high-trust aggregated marts and dimensional models powering executive analytics and ML inference."
          datasets={goldDatasets}
          totalLayerCount={ENGINEERING_OVERVIEW_BASELINES.goldDatasets}
          onExploreLayer={onExploreLayer}
          onSelectDataset={onSelectDataset}
        />
      </div>
    </section>
  );
}
