import { ArrowRight, Award, Database, ShieldCheck } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import type { MedallionDataset, MedallionLayer } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface LayerCardProps {
  layer: MedallionLayer;
  title: string;
  purpose: string;
  datasets: MedallionDataset[];
  totalLayerCount: number;
  onExploreLayer: (layer: MedallionLayer) => void;
  onSelectDataset: (dataset: MedallionDataset) => void;
}

const LAYER_STYLING: Record<
  MedallionLayer,
  {
    icon: typeof Database;
    badgeColor: string;
    accentBorder: string;
    surfaceTint: string;
  }
> = {
  Bronze: {
    icon: Database,
    badgeColor: 'text-amber-600 dark:text-amber-400',
    accentBorder: 'border-amber-500/35 hover:border-amber-500/60',
    surfaceTint: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  Silver: {
    icon: ShieldCheck,
    badgeColor: 'text-slate-600 dark:text-slate-300',
    accentBorder: 'border-slate-400/40 hover:border-slate-400/70',
    surfaceTint: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
  },
  Gold: {
    icon: Award,
    badgeColor: 'text-yellow-600 dark:text-yellow-400',
    accentBorder: 'border-yellow-500/40 hover:border-yellow-500/70',
    surfaceTint: 'bg-yellow-500/12 text-yellow-600 dark:text-yellow-400',
  },
};

export function LayerCard({
  layer,
  title,
  purpose,
  datasets,
  totalLayerCount,
  onExploreLayer,
  onSelectDataset,
}: LayerCardProps) {
  const style = LAYER_STYLING[layer];
  const Icon = style.icon;

  return (
    <Card className={cn('flex flex-col justify-between transition-colors', style.accentBorder)}>
      <div>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
                  style.surfaceTint
                )}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <CardTitle className="text-base">{title}</CardTitle>
                <div className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  {totalLayerCount} total datasets
                </div>
              </div>
            </div>
            <span className={cn('font-mono text-xs font-semibold', style.badgeColor)}>
              {layer}
            </span>
          </div>
          <p className="pt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {purpose}
          </p>
        </CardHeader>

        <CardContent className="space-y-2.5">
          {datasets.map((ds) => (
            <button
              key={ds.id}
              type="button"
              onClick={() => onSelectDataset(ds)}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                  {ds.name}
                </span>
                <StatusBadge
                  status={
                    ds.status === 'Active'
                      ? 'healthy'
                      : ds.status === 'Warning' || ds.status === 'Validating'
                      ? 'warning'
                      : 'critical'
                  }
                  label={ds.status}
                />
              </div>

              {layer === 'Bronze' && (
                <div className="mt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{ds.sourceSystem}</span>
                    <span className="font-mono tabular-nums text-[var(--text-primary)]">
                      {ds.records.toLocaleString()} rows
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-[var(--text-muted)]">
                    {ds.schemaSummary} · {ds.ingestionTimestamp}
                  </div>
                </div>
              )}

              {layer === 'Silver' && (
                <div className="mt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
                  <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
                    <span>Nulls handled: {ds.nullsHandled?.toLocaleString() ?? 0}</span>
                    <span>Dups removed: {ds.duplicatesRemoved?.toLocaleString() ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--text-muted)]">
                    <span>Std fields: {ds.standardizedFields ?? 0}</span>
                    <span>{ds.validationStatus}</span>
                  </div>
                </div>
              )}

              {layer === 'Gold' && (
                <div className="mt-2 space-y-1 text-[11px] text-[var(--text-secondary)]">
                  <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
                    <span>{ds.records.toLocaleString()} agg rows</span>
                    <span className="text-[var(--status-success)]">
                      Quality: {ds.qualityScore.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--text-muted)]">
                    <span className="truncate">{ds.businessMetricsSummary}</span>
                    <span className="font-mono shrink-0">Refreshed {ds.lastUpdated}</span>
                  </div>
                </div>
              )}
            </button>
          ))}
        </CardContent>
      </div>

      <div className="border-t border-[var(--border-subtle)] px-5 py-3">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-between"
          onClick={() => onExploreLayer(layer)}
        >
          <span>Explore {layer} Datasets</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
