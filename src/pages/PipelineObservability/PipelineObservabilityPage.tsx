import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  GitBranch,
  RefreshCw,
  Terminal,
  X,
} from 'lucide-react';
import { FilterDropdown, LoadingState, PageHeader } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import { observabilityService } from '@/src/services/observabilityService';
import type {
  FilterOption,
  MonitoredPipeline,
  ObservabilityDateRange,
  ObservabilityOverviewMetrics,
  PipelineAlertItem,
  PipelineAlertStatus,
  PipelineComparisonItem,
  PipelineDurationPoint,
  PipelineLogEntry,
  PipelineSuccessFailPoint,
  PipelineThroughputPoint,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { PipelineAlerts } from './components/PipelineAlerts';
import { PipelineExecutionTable } from './components/PipelineExecutionTable';
import { PipelineLogsViewer } from './components/PipelineLogsViewer';
import { PipelineOverview } from './components/PipelineOverview';
import { PipelinePerformanceCharts } from './components/PipelinePerformanceCharts';
import { TaskExecutionTimeline } from './components/TaskExecutionTimeline';

type ObservabilityTab =
  | 'overview'
  | 'analytics'
  | 'tasks'
  | 'logs'
  | 'alerts';

const DATE_RANGE_OPTIONS: FilterOption[] = [
  { value: '1h', label: 'Last 1 hour' },
  { value: '6h', label: 'Last 6 hours' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: 'custom', label: 'Custom range' },
];

export function PipelineObservabilityPage() {
  useDocumentTitle('Pipeline Observability');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<ObservabilityTab>('overview');
  const [dateRange, setDateRange] = useState<ObservabilityDateRange>('24h');
  const [customStart, setCustomStart] = useState('2026-12-15');
  const [customEnd, setCustomEnd] = useState('2026-12-16');
  const [lastUpdated, setLastUpdated] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  const [metrics, setMetrics] = useState<ObservabilityOverviewMetrics | null>(null);
  const [pipelines, setPipelines] = useState<MonitoredPipeline[]>([]);
  const [logs, setLogs] = useState<PipelineLogEntry[]>([]);
  const [alerts, setAlerts] = useState<PipelineAlertItem[]>([]);

  const [selectedPipelineId, setSelectedPipelineId] = useState<string>('PL-102');
  const [logsFilterPipelineId, setLogsFilterPipelineId] = useState<string>('all');

  const [duration7d, setDuration7d] = useState<PipelineDurationPoint[]>([]);
  const [successFailTrend, setSuccessFailTrend] = useState<PipelineSuccessFailPoint[]>([]);
  const [throughput, setThroughput] = useState<PipelineThroughputPoint[]>([]);
  const [comparison, setComparison] = useState<PipelineComparisonItem[]>([]);

  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [overviewData, pipelineList, logList, alertList, perfData] =
      await Promise.all([
        observabilityService.getOverview(dateRange),
        observabilityService.getPipelines(),
        observabilityService.getLogs(),
        observabilityService.getAlerts(),
        observabilityService.getPerformanceAnalytics(selectedPipelineId),
      ]);

    setMetrics(overviewData);
    setPipelines(pipelineList);
    setLogs(logList);
    setAlerts(alertList);
    setDuration7d(perfData.duration7d);
    setSuccessFailTrend(perfData.successFailTrend);
    setThroughput(perfData.throughput);
    setComparison(perfData.comparison);
    setLastUpdated(
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
    setLoading(false);
  }, [dateRange, selectedPipelineId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
    setBannerMessage('Refreshed pipeline observability telemetry and execution logs.');
  };

  const handleUpdateAlertStatus = async (id: string, status: PipelineAlertStatus) => {
    const updated = await observabilityService.updateAlertStatus(id, status);
    await loadAll();
    setBannerMessage(
      `Pipeline alert ${updated.id} marked "${updated.status}"${
        updated.linkedIncidentId ? ` (${updated.linkedIncidentId})` : ''
      }.`
    );
  };

  if (loading || !metrics) {
    return <LoadingState variant="page" />;
  }

  const activeAlertsCount = alerts.filter(
    (a) => a.status === 'Active' || a.status === 'Incident Created'
  ).length;

  return (
    <div className="space-y-6 pb-8">
      {bannerMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-[var(--status-success)]/40 bg-[var(--status-success-soft)] px-4 py-2.5 text-xs text-[var(--text-primary)]"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[var(--status-success)]"
              aria-hidden="true"
            />
            <span>{bannerMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <PageHeader
        title="Pipeline Observability"
        description="Monitor live-style pipeline execution telemetry, task-level bottlenecks, performance analytics, structured logs, and alerts."
        icon={Activity}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
              Updated {lastUpdated}
            </span>
            <FilterDropdown
              label="Window"
              options={DATE_RANGE_OPTIONS}
              selectedValue={dateRange}
              onSelect={(v) => setDateRange(v as ObservabilityDateRange)}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleRefresh()}
              disabled={refreshing}
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')}
                aria-hidden="true"
              />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </Button>
          </div>
        }
      />

      {dateRange === 'custom' && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs">
          <Calendar className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span className="font-medium text-[var(--text-secondary)]">Custom Date Window:</span>
          <Input
            type="date"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
            className="h-8 w-36 font-mono text-xs"
            aria-label="Custom start date"
          />
          <span className="text-[var(--text-muted)]">to</span>
          <Input
            type="date"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="h-8 w-36 font-mono text-xs"
            aria-label="Custom end date"
          />
        </div>
      )}

      {/* Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Pipeline Observability sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3"
      >
        {[
          { id: 'overview' as const, label: 'Overview & Executions', icon: Activity },
          { id: 'analytics' as const, label: 'Performance Analytics', icon: BarChart3 },
          { id: 'tasks' as const, label: 'Task-Level DAG Timeline', icon: GitBranch },
          { id: 'logs' as const, label: 'Logs & Error Stream', icon: Terminal },
          {
            id: 'alerts' as const,
            label: `Pipeline Alerts (${activeAlertsCount})`,
            icon: Bell,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                active
                  ? 'bg-[var(--bg-active)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8">
          <PipelineOverview metrics={metrics} />
          <PipelineExecutionTable
            pipelines={pipelines}
            logs={logs}
            onInspectTasks={(pl) => {
              setSelectedPipelineId(pl.id);
              setActiveTab('tasks');
            }}
            onInspectLogs={(pl) => {
              setLogsFilterPipelineId(pl.id);
              setActiveTab('logs');
            }}
          />
        </div>
      )}

      {activeTab === 'analytics' && (
        <PipelinePerformanceCharts
          pipelines={pipelines}
          selectedPipelineId={selectedPipelineId}
          onSelectPipelineId={setSelectedPipelineId}
          duration7d={duration7d}
          successFailTrend={successFailTrend}
          throughput={throughput}
          comparison={comparison}
        />
      )}

      {activeTab === 'tasks' && (
        <TaskExecutionTimeline
          pipelines={pipelines}
          logs={logs}
          selectedPipelineId={selectedPipelineId}
          onSelectPipelineId={setSelectedPipelineId}
        />
      )}

      {activeTab === 'logs' && (
        <PipelineLogsViewer
          key={logsFilterPipelineId}
          logs={logs}
          pipelines={pipelines}
          initialPipelineFilter={logsFilterPipelineId}
        />
      )}

      {activeTab === 'alerts' && (
        <PipelineAlerts
          alerts={alerts}
          onUpdateStatus={handleUpdateAlertStatus}
        />
      )}
    </div>
  );
}
