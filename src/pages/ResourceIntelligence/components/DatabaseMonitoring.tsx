import { AlertTriangle, Database } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { evaluateResourceHealth } from '@/src/mock-data/resourceIntelligence';
import type { DatabaseMonitoringState, ResourceThresholdConfig } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface DatabaseMonitoringProps {
  database: DatabaseMonitoringState;
  thresholds: ResourceThresholdConfig;
}

export function DatabaseMonitoring({
  database,
  thresholds,
}: DatabaseMonitoringProps) {
  const poolHealth = evaluateResourceHealth(database.poolUtilizationPct, thresholds);

  return (
    <section
      aria-labelledby="ri-db-heading"
      className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
            <Database className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 id="ri-db-heading" className="text-sm font-semibold text-[var(--text-primary)]">
              Database Connection &amp; Query Health
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              PostgreSQL pool saturation and slow-query latency telemetry
            </p>
          </div>
        </div>
        <StatusBadge
          status={poolHealth === 'Critical' ? 'critical' : poolHealth === 'Warning' ? 'warning' : 'healthy'}
          label={`${poolHealth} (${database.poolUtilizationPct}%)`}
        />
      </div>

      {database.poolUtilizationPct >= thresholds.warningPct && (
        <div className="flex items-center gap-2 rounded-md border border-[var(--status-warning)]/40 bg-[var(--status-warning-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
          <span>
            Connection pool utilization ({database.activeConnections}/{database.maxConnections}) is elevated. Review {database.slowQueriesCount} slow queries.
          </span>
        </div>
      )}

      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[var(--text-secondary)]">Connection Pool Saturation</span>
          <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
            {database.activeConnections} active / {database.maxConnections} max ({database.poolUtilizationPct}%)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
          <div
            className={cn(
              'h-full rounded-full',
              poolHealth === 'Critical'
                ? 'bg-[var(--status-error)]'
                : poolHealth === 'Warning'
                ? 'bg-[var(--status-warning)]'
                : 'bg-[var(--status-success)]'
            )}
            style={{ width: `${Math.min(100, database.poolUtilizationPct)}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Active Connections</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
            {database.activeConnections}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Idle Connections</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-secondary)]">
            {database.idleConnections}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Max Connections</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
            {database.maxConnections}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Avg Query Response</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
            {database.avgQueryTimeMs} ms
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Slow Queries</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--status-warning)]">
            {String(database.slowQueriesCount).padStart(2, '0')}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] p-2.5">
          <div className="text-[var(--text-muted)]">Pool Utilization</div>
          <div className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)]">
            {database.poolUtilizationPct}%
          </div>
        </div>
      </div>
    </section>
  );
}
