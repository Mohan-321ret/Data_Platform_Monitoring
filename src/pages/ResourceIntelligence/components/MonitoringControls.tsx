import { Pause, Play, RefreshCw } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';

interface MonitoringControlsProps {
  isMonitoringActive: boolean;
  refreshIntervalSec: number;
  lastUpdated: string;
  onToggleMonitoring: () => void;
  onChangeInterval: (seconds: number) => void;
  onRefreshNow: () => void;
}

export function MonitoringControls({
  isMonitoringActive,
  refreshIntervalSec,
  lastUpdated,
  onToggleMonitoring,
  onChangeInterval,
  onRefreshNow,
}: MonitoringControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[var(--text-secondary)]">Monitoring Status:</span>
          <StatusBadge
            status={isMonitoringActive ? 'healthy' : 'neutral'}
            label={isMonitoringActive ? 'Active' : 'Paused'}
          />
        </div>
        <span className="hidden text-[var(--border-strong)] sm:inline">|</span>
        <span className="font-mono text-[var(--text-muted)]">
          Last updated: {lastUpdated}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
          <span>Interval:</span>
          <select
            aria-label="Monitoring refresh interval"
            value={refreshIntervalSec}
            onChange={(e) => onChangeInterval(Number(e.target.value))}
            className="h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 font-mono text-xs text-[var(--text-primary)]"
          >
            <option value={10}>10s</option>
            <option value={30}>30s</option>
            <option value={60}>60s</option>
          </select>
        </label>

        <Button variant="outline" size="sm" onClick={onRefreshNow}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh Now</span>
        </Button>

        <Button
          variant={isMonitoringActive ? 'outline' : 'default'}
          size="sm"
          onClick={onToggleMonitoring}
        >
          {isMonitoringActive ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pause Monitoring</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resume Monitoring</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
