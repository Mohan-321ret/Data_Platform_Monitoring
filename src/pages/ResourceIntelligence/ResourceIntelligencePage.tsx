import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Flame,
  GitCommitHorizontal,
  HardDrive,
  Server,
  Sparkles,
  X,
} from 'lucide-react';
import { LoadingState, PageHeader, StatusBadge } from '@/src/components/common';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import {
  resourceMonitoringService,
  type ResourceSnapshot,
} from '@/src/services/resourceMonitoringService';
import type {
  AnomalyStatus,
  BottleneckStatus,
  ResourceThresholdConfig,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { BottleneckDetection } from './components/BottleneckDetection';
import { CpuMonitoring } from './components/CpuMonitoring';
import { DatabaseMonitoring } from './components/DatabaseMonitoring';
import { DiskMonitoring } from './components/DiskMonitoring';
import { MemoryMonitoring } from './components/MemoryMonitoring';
import { MonitoringControls } from './components/MonitoringControls';
import { NetworkMonitoring } from './components/NetworkMonitoring';
import { PipelineResourceTable } from './components/PipelineResourceTable';
import { ResourceAnomalies } from './components/ResourceAnomalies';
import { ResourceOverview } from './components/ResourceOverview';
import { ResourcePipelineCorrelation } from './components/ResourcePipelineCorrelation';
import { WorkerMonitoring } from './components/WorkerMonitoring';

type ResourceTab =
  | 'overview'
  | 'compute'
  | 'storage-db'
  | 'pipelines-bottlenecks'
  | 'anomalies-correlation';

export function ResourceIntelligencePage() {
  useDocumentTitle('Resource Intelligence');

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ResourceTab>('overview');
  const [snapshot, setSnapshot] = useState<ResourceSnapshot | null>(null);
  const [isMonitoringActive, setIsMonitoringActive] = useState(true);
  const [refreshIntervalSec, setRefreshIntervalSec] = useState(30);
  const [lastUpdated, setLastUpdated] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
  const [warningNotice, setWarningNotice] = useState<string | null>(null);
  const [correlationPipelineId, setCorrelationPipelineId] = useState<string>('PL-102');

  const applySnapshot = useCallback((next: ResourceSnapshot) => {
    setSnapshot(next);
    setLastUpdated(
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
    setLoading(false);
  }, []);

  const loadInitial = useCallback(async () => {
    const snap = await resourceMonitoringService.getSnapshot();
    applySnapshot(snap);
  }, [applySnapshot]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  // Single safely managed monitoring interval cleaned up on pause/unmount
  useEffect(() => {
    if (!isMonitoringActive) return;
    const timer = window.setInterval(() => {
      void resourceMonitoringService.tickRefresh().then(applySnapshot);
    }, refreshIntervalSec * 1000);
    return () => window.clearInterval(timer);
  }, [isMonitoringActive, refreshIntervalSec, applySnapshot]);

  const handleManualRefresh = async () => {
    const snap = await resourceMonitoringService.tickRefresh();
    applySnapshot(snap);
  };

  const handleSaveThresholds = async (next: ResourceThresholdConfig) => {
    const snap = await resourceMonitoringService.updateThresholds(next);
    applySnapshot(snap);
    setWarningNotice(
      `Updated monitoring thresholds: Warning >= ${snap.thresholds.warningPct}%, Critical > ${snap.thresholds.criticalPct}%.`
    );
  };

  const handleSimulateCpuSpike = async () => {
    const snap = await resourceMonitoringService.simulateCpuSpike();
    applySnapshot(snap);
    setWarningNotice(
      'Simulated CPU Spike: Cluster CPU utilization reached 91% and generated a Critical resource alert.'
    );
  };

  const handleResetCpu = async () => {
    const snap = await resourceMonitoringService.resetCpuSimulation();
    applySnapshot(snap);
    setWarningNotice(null);
  };

  const handleSimulateMemoryPressure = async () => {
    const snap = await resourceMonitoringService.simulateMemoryPressure();
    applySnapshot(snap);
    setWarningNotice(
      'Simulated Memory Pressure: Customer Silver Transformation reached 9.8 GB (91% pool saturation).'
    );
  };

  const handleResetMemory = async () => {
    const snap = await resourceMonitoringService.resetMemorySimulation();
    applySnapshot(snap);
    setWarningNotice(null);
  };

  const handleSimulateStorageGrowth = async () => {
    const snap = await resourceMonitoringService.simulateStorageGrowth();
    applySnapshot(snap);
    setWarningNotice(
      'Simulated Storage Growth: Disk utilization rose to 87% (435 / 500 GB).'
    );
  };

  const handleResetStorage = async () => {
    const snap = await resourceMonitoringService.resetStorageSimulation();
    applySnapshot(snap);
    setWarningNotice(null);
  };

  const handleSimulateNetworkSpike = async () => {
    const snap = await resourceMonitoringService.simulateNetworkSpike();
    applySnapshot(snap);
    setWarningNotice(
      'Simulated Network Spike: Throughput jumped to 950 Mbps with 74 ms latency.'
    );
  };

  const handleResetNetwork = async () => {
    const snap = await resourceMonitoringService.resetNetworkSimulation();
    applySnapshot(snap);
    setWarningNotice(null);
  };

  const handleSimulateAnomaly = async () => {
    const snap = await resourceMonitoringService.simulateAnomaly();
    applySnapshot(snap);
    setWarningNotice(
      'Generated simulated resource anomaly using predefined mock telemetry rules.'
    );
  };

  const handleUpdateBottleneckStatus = async (id: string, status: BottleneckStatus) => {
    const snap = await resourceMonitoringService.updateBottleneckStatus(id, status);
    applySnapshot(snap);
  };

  const handleUpdateAnomalyStatus = async (id: string, status: AnomalyStatus) => {
    const snap = await resourceMonitoringService.updateAnomalyStatus(id, status);
    applySnapshot(snap);
  };

  if (loading || !snapshot) {
    return <LoadingState variant="page" />;
  }

  return (
    <div className="space-y-6 pb-8">
      {warningNotice && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-[var(--status-warning)]/40 bg-[var(--status-warning-soft)] px-4 py-2.5 text-xs text-[var(--text-primary)]"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-[var(--status-warning)]"
              aria-hidden="true"
            />
            <span>{warningNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setWarningNotice(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <PageHeader
        title="Resource Intelligence"
        description="Monitor CPU, memory, disk, network, database pools, worker queues, bottlenecks, anomalies, and pipeline-resource correlation."
        icon={Cpu}
      />

      <MonitoringControls
        isMonitoringActive={isMonitoringActive}
        refreshIntervalSec={refreshIntervalSec}
        lastUpdated={lastUpdated}
        onToggleMonitoring={() => setIsMonitoringActive((prev) => !prev)}
        onChangeInterval={setRefreshIntervalSec}
        onRefreshNow={() => void handleManualRefresh()}
      />

      {/* Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Resource Intelligence sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3"
      >
        {[
          { id: 'overview' as const, label: 'Overview & Alerts', icon: Activity },
          { id: 'compute' as const, label: 'CPU & Memory', icon: Cpu },
          { id: 'storage-db' as const, label: 'Disk, Network, DB & Workers', icon: HardDrive },
          {
            id: 'pipelines-bottlenecks' as const,
            label: `Pipeline Usage & Bottlenecks (${snapshot.bottlenecks.filter((b) => b.status !== 'Resolved').length})`,
            icon: Flame,
          },
          {
            id: 'anomalies-correlation' as const,
            label: 'Anomalies & Correlation',
            icon: GitCommitHorizontal,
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
          <ResourceOverview
            kpis={snapshot.kpis}
            thresholds={snapshot.thresholds}
            onSaveThresholds={handleSaveThresholds}
          />

          {/* Active Resource Alerts Strip */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Server className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Active Infrastructure Alerts ({snapshot.alerts.length})</span>
            </h3>
            <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {snapshot.alerts.map((al) => (
                <div
                  key={al.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[var(--text-muted)]">{al.id}</span>
                    <StatusBadge
                      status={al.severity === 'Critical' ? 'critical' : 'warning'}
                      label={al.severity}
                    />
                    <span className="rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      {al.resource}
                    </span>
                    <span className="text-[var(--text-primary)]">{al.message}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {al.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <PipelineResourceTable
            items={snapshot.pipelineUsage}
            onCorrelatePipeline={(plId) => {
              setCorrelationPipelineId(plId);
              setActiveTab('anomalies-correlation');
            }}
          />
        </div>
      )}

      {activeTab === 'compute' && (
        <div className="space-y-6">
          <CpuMonitoring
            cpu={snapshot.cpu}
            timeSeries={snapshot.timeSeries}
            services={snapshot.services}
            thresholds={snapshot.thresholds}
            onSimulateSpike={handleSimulateCpuSpike}
            onResetSimulation={handleResetCpu}
          />
          <MemoryMonitoring
            memory={snapshot.memory}
            timeSeries={snapshot.timeSeries}
            services={snapshot.services}
            thresholds={snapshot.thresholds}
            onSimulatePressure={handleSimulateMemoryPressure}
            onResetSimulation={handleResetMemory}
          />
        </div>
      )}

      {activeTab === 'storage-db' && (
        <div className="space-y-6">
          <DiskMonitoring
            disk={snapshot.disk}
            timeSeries={snapshot.timeSeries}
            services={snapshot.services}
            thresholds={snapshot.thresholds}
            onSimulateGrowth={handleSimulateStorageGrowth}
            onResetSimulation={handleResetStorage}
          />
          <NetworkMonitoring
            network={snapshot.network}
            timeSeries={snapshot.timeSeries}
            onSimulateSpike={handleSimulateNetworkSpike}
            onResetSimulation={handleResetNetwork}
          />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <DatabaseMonitoring
              database={snapshot.database}
              thresholds={snapshot.thresholds}
            />
            <WorkerMonitoring workers={snapshot.workers} />
          </div>
        </div>
      )}

      {activeTab === 'pipelines-bottlenecks' && (
        <div className="space-y-8">
          <PipelineResourceTable
            items={snapshot.pipelineUsage}
            onCorrelatePipeline={(plId) => {
              setCorrelationPipelineId(plId);
              setActiveTab('anomalies-correlation');
            }}
          />
          <BottleneckDetection
            bottlenecks={snapshot.bottlenecks}
            onUpdateStatus={handleUpdateBottleneckStatus}
          />
        </div>
      )}

      {activeTab === 'anomalies-correlation' && (
        <div className="space-y-8">
          <ResourcePipelineCorrelation
            correlations={snapshot.correlations}
            selectedPipelineId={correlationPipelineId}
          />
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              Correlation and anomaly modules use deterministic rule-based mock baselines prepared for future Prometheus, cAdvisor, Node Exporter, and Airflow integrations.
            </span>
          </div>
          <ResourceAnomalies
            series={snapshot.anomalySeries}
            anomalies={snapshot.anomalies}
            onSimulateAnomaly={handleSimulateAnomaly}
            onUpdateStatus={handleUpdateAnomalyStatus}
          />
        </div>
      )}
    </div>
  );
}
