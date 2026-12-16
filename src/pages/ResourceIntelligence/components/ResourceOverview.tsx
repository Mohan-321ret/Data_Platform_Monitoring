import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Database,
  HardDrive,
  MemoryStick,
  Network,
  SlidersHorizontal,
} from 'lucide-react';
import { ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { evaluateResourceHealth } from '@/src/mock-data/resourceIntelligence';
import type {
  ResourceHealthState,
  ResourceOverviewKPIs,
  ResourceThresholdConfig,
  StatusVariant,
} from '@/src/types';

interface ResourceOverviewProps {
  kpis: ResourceOverviewKPIs;
  thresholds: ResourceThresholdConfig;
  onSaveThresholds: (next: ResourceThresholdConfig) => Promise<void>;
}

const HEALTH_TO_VARIANT: Record<ResourceHealthState, StatusVariant> = {
  Healthy: 'healthy',
  Warning: 'warning',
  Critical: 'critical',
};

export function ResourceOverview({
  kpis,
  thresholds,
  onSaveThresholds,
}: ResourceOverviewProps) {
  const [configOpen, setConfigOpen] = useState(false);
  const [warnVal, setWarnVal] = useState(String(thresholds.warningPct));
  const [critVal, setCritVal] = useState(String(thresholds.criticalPct));

  const cpuState = evaluateResourceHealth(kpis.cpuPct, thresholds);
  const memState = evaluateResourceHealth(kpis.memoryPct, thresholds);
  const diskState = evaluateResourceHealth(kpis.diskPct, thresholds);
  const dbState = evaluateResourceHealth(kpis.dbConnections, thresholds);

  const cards = [
    {
      title: 'CPU Utilization',
      value: `${kpis.cpuPct}%`,
      subtitle: '32 vCPU cluster load',
      icon: Cpu,
      state: cpuState,
    },
    {
      title: 'Memory Utilization',
      value: `${kpis.memoryPct}%`,
      subtitle: '16 GB executor pool',
      icon: MemoryStick,
      state: memState,
    },
    {
      title: 'Disk Utilization',
      value: `${kpis.diskPct}%`,
      subtitle: '500 GB NVMe storage',
      icon: HardDrive,
      state: diskState,
    },
    {
      title: 'Network Throughput',
      value: `${kpis.networkMbps} Mbps`,
      subtitle: 'Ingress + egress aggregate',
      icon: Network,
      state: (kpis.networkMbps > 750 ? 'Warning' : 'Healthy') as ResourceHealthState,
    },
    {
      title: 'Active Workers',
      value: kpis.activeWorkers,
      subtitle: '24 total worker slots',
      icon: Activity,
      state: 'Healthy' as ResourceHealthState,
    },
    {
      title: 'Database Connections',
      value: kpis.dbConnections,
      subtitle: '100 max pool capacity',
      icon: Database,
      state: dbState,
    },
    {
      title: 'Resource Alerts',
      value: String(kpis.resourceAlertsCount).padStart(2, '0'),
      subtitle: 'Active infra notices',
      icon: AlertTriangle,
      state: (kpis.resourceAlertsCount > 0 ? 'Warning' : 'Healthy') as ResourceHealthState,
    },
  ];

  return (
    <section aria-labelledby="ri-overview-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="ri-overview-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Resource Intelligence Overview
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Infrastructure utilization across compute, memory, storage, network, workers, and database pools.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <StatusBadge status="healthy" label={`Healthy <${thresholds.warningPct}%`} />
          <StatusBadge
            status="warning"
            label={`Warning ${thresholds.warningPct}–${thresholds.criticalPct}%`}
          />
          <StatusBadge status="critical" label={`Critical >${thresholds.criticalPct}%`} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setWarnVal(String(thresholds.warningPct));
              setCritVal(String(thresholds.criticalPct));
              setConfigOpen(true);
            }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thresholds</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
                    {card.title}
                  </span>
                </div>
                <StatusBadge status={HEALTH_TO_VARIANT[card.state]} label={card.state} />
              </div>

              <div className="mt-3">
                <div className="font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {card.value}
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">{card.subtitle}</div>
              </div>
            </div>
          );
        })}
      </div>

      <ReusableModal
        open={configOpen}
        onOpenChange={setConfigOpen}
        title="Configure Resource Alert Thresholds"
        description="Customize Healthy / Warning / Critical utilization thresholds used across Resource Intelligence cards and charts."
        maxWidthClass="max-w-sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setConfigOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                void onSaveThresholds({
                  warningPct: Number(warnVal) || 70,
                  criticalPct: Number(critVal) || 85,
                });
                setConfigOpen(false);
              }}
            >
              Save Thresholds
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">
              Warning Threshold (%)
            </span>
            <Input
              type="number"
              value={warnVal}
              onChange={(e) => setWarnVal(e.target.value)}
              className="font-mono"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">
              Critical Threshold (%)
            </span>
            <Input
              type="number"
              value={critVal}
              onChange={(e) => setCritVal(e.target.value)}
              className="font-mono"
            />
          </label>
        </div>
      </ReusableModal>
    </section>
  );
}
