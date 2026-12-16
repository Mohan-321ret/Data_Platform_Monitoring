import { aiIntelligenceService } from './aiIntelligenceService';
import { simulateMockLatency } from './apiClient';
import { auditService } from './auditService';
import { notificationService } from './notificationService';
import {
  DEFAULT_RESOURCE_THRESHOLDS,
  evaluateResourceHealth,
  INITIAL_ANOMALY_SERIES,
  INITIAL_BOTTLENECKS,
  INITIAL_CPU_STATE,
  INITIAL_DB_STATE,
  INITIAL_DISK_STATE,
  INITIAL_MEMORY_STATE,
  INITIAL_NETWORK_STATE,
  INITIAL_PIPELINE_RESOURCE_USAGE,
  INITIAL_RESOURCE_ANOMALIES,
  INITIAL_RESOURCE_TIME_SERIES,
  INITIAL_SERVICE_USAGE,
  INITIAL_WORKER_STATE,
  PIPELINE_CORRELATIONS,
} from '@/src/mock-data/resourceIntelligence';
import type {
  AnomalyStatus,
  BottleneckStatus,
  CpuMetricsState,
  DatabaseMonitoringState,
  DiskMetricsState,
  MemoryMetricsState,
  NetworkMetricsState,
  PipelineResourceCorrelation,
  PipelineResourceUsage,
  ResourceAlertBannerItem,
  ResourceAnomaly,
  ResourceAnomalyPoint,
  ResourceBottleneck,
  ResourceOverviewKPIs,
  ResourceThresholdConfig,
  ResourceTimePoint,
  ServiceUsageItem,
  WorkerMonitoringState,
} from '@/src/types';

export interface ResourceSnapshot {
  thresholds: ResourceThresholdConfig;
  kpis: ResourceOverviewKPIs;
  timeSeries: ResourceTimePoint[];
  services: ServiceUsageItem[];
  cpu: CpuMetricsState;
  memory: MemoryMetricsState;
  disk: DiskMetricsState;
  network: NetworkMetricsState;
  database: DatabaseMonitoringState;
  workers: WorkerMonitoringState;
  pipelineUsage: PipelineResourceUsage[];
  bottlenecks: ResourceBottleneck[];
  anomalySeries: ResourceAnomalyPoint[];
  anomalies: ResourceAnomaly[];
  alerts: ResourceAlertBannerItem[];
  correlations: PipelineResourceCorrelation[];
}

/**
 * Frontend service abstraction prepared for future Prometheus / cAdvisor / Node Exporter integration.
 */
class ResourceMonitoringService {
  private thresholds: ResourceThresholdConfig = { ...DEFAULT_RESOURCE_THRESHOLDS };
  private timeSeries: ResourceTimePoint[] = INITIAL_RESOURCE_TIME_SERIES.map((p) => ({ ...p }));
  private services: ServiceUsageItem[] = INITIAL_SERVICE_USAGE.map((s) => ({ ...s }));
  private cpu: CpuMetricsState = { ...INITIAL_CPU_STATE };
  private memory: MemoryMetricsState = { ...INITIAL_MEMORY_STATE };
  private disk: DiskMetricsState = { ...INITIAL_DISK_STATE };
  private network: NetworkMetricsState = { ...INITIAL_NETWORK_STATE };
  private database: DatabaseMonitoringState = { ...INITIAL_DB_STATE };
  private workers: WorkerMonitoringState = {
    ...INITIAL_WORKER_STATE,
    utilizationSeries: INITIAL_WORKER_STATE.utilizationSeries.map((u) => ({ ...u })),
  };
  private pipelineUsage: PipelineResourceUsage[] = INITIAL_PIPELINE_RESOURCE_USAGE.map((p) => ({
    ...p,
  }));
  private bottlenecks: ResourceBottleneck[] = INITIAL_BOTTLENECKS.map((b) => ({
    ...b,
    possibleImpacts: [...b.possibleImpacts],
    suggestedActions: [...b.suggestedActions],
  }));
  private anomalySeries: ResourceAnomalyPoint[] = INITIAL_ANOMALY_SERIES.map((a) => ({ ...a }));
  private anomalies: ResourceAnomaly[] = INITIAL_RESOURCE_ANOMALIES.map((a) => ({ ...a }));
  private alerts: ResourceAlertBannerItem[] = [
    {
      id: 'RA-101',
      resource: 'Memory',
      severity: 'Critical',
      message: 'Silver Transformation heap reached 7.0 GB on worker-silver-03.',
      timestamp: '10:31 AM',
    },
    {
      id: 'RA-102',
      resource: 'CPU',
      severity: 'Critical',
      message: 'Silver Transformation service CPU peaked at 88%.',
      timestamp: '10:30 AM',
    },
    {
      id: 'RA-103',
      resource: 'Database',
      severity: 'Warning',
      message: 'PostgreSQL connection pool at 72% (72 / 100 connections).',
      timestamp: '10:25 AM',
    },
    {
      id: 'RA-104',
      resource: 'Memory',
      severity: 'Warning',
      message: 'Cluster memory utilization at 74% (Warning threshold 70%).',
      timestamp: '10:24 AM',
    },
  ];

  private buildSnapshot(): ResourceSnapshot {
    const kpis: ResourceOverviewKPIs = {
      cpuPct: this.cpu.currentPct,
      memoryPct: this.memory.utilizationPct,
      diskPct: this.disk.utilizationPct,
      networkMbps: this.network.throughputMbps,
      activeWorkers: this.workers.activeWorkers,
      dbConnections: this.database.activeConnections,
      resourceAlertsCount: this.alerts.length,
    };

    return {
      thresholds: { ...this.thresholds },
      kpis,
      timeSeries: this.timeSeries.map((p) => ({ ...p })),
      services: this.services.map((s) => ({ ...s })),
      cpu: { ...this.cpu },
      memory: { ...this.memory },
      disk: { ...this.disk },
      network: { ...this.network },
      database: { ...this.database },
      workers: {
        ...this.workers,
        utilizationSeries: this.workers.utilizationSeries.map((u) => ({ ...u })),
      },
      pipelineUsage: this.pipelineUsage.map((p) => ({ ...p })),
      bottlenecks: this.bottlenecks.map((b) => ({ ...b })),
      anomalySeries: this.anomalySeries.map((a) => ({ ...a })),
      anomalies: this.anomalies.map((a) => ({ ...a })),
      alerts: this.alerts.map((a) => ({ ...a })),
      correlations: PIPELINE_CORRELATIONS,
    };
  }

  private nowLabel(): string {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  async getSnapshot(): Promise<ResourceSnapshot> {
    return simulateMockLatency(this.buildSnapshot(), 100);
  }

  async updateThresholds(next: ResourceThresholdConfig): Promise<ResourceSnapshot> {
    this.thresholds = {
      warningPct: Math.max(40, Math.min(84, next.warningPct)),
      criticalPct: Math.max(50, Math.min(98, next.criticalPct)),
    };
    this.services = this.services.map((s) => ({
      ...s,
      status: evaluateResourceHealth(s.cpuPct, this.thresholds),
    }));
    return simulateMockLatency(this.buildSnapshot(), 80);
  }

  async tickRefresh(): Promise<ResourceSnapshot> {
    const jitter = (val: number, delta: number, min: number, max: number) =>
      Math.max(min, Math.min(max, Math.round(val + (Math.random() * 2 - 1) * delta)));

    const nextCpu = this.cpu.spikeActive ? this.cpu.currentPct : jitter(this.cpu.currentPct, 2, 55, 76);
    const nextMemPct = this.memory.pressureActive
      ? this.memory.utilizationPct
      : jitter(this.memory.utilizationPct, 1, 66, 78);
    const nextMemGb = Number(((nextMemPct / 100) * this.memory.totalGb).toFixed(1));
    const nextIn = this.network.spikeActive
      ? this.network.incomingMbps
      : jitter(this.network.incomingMbps, 10, 210, 290);
    const nextOut = this.network.spikeActive
      ? this.network.outgoingMbps
      : jitter(this.network.outgoingMbps, 8, 140, 210);

    this.cpu.currentPct = nextCpu;
    this.memory.utilizationPct = nextMemPct;
    this.memory.usedGb = nextMemGb;
    this.memory.availableGb = Number((this.memory.totalGb - nextMemGb).toFixed(1));
    this.network.incomingMbps = nextIn;
    this.network.outgoingMbps = nextOut;
    this.network.throughputMbps = nextIn + nextOut;

    const last = this.timeSeries[this.timeSeries.length - 1];
    const point: ResourceTimePoint = {
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      cpuPct: this.cpu.currentPct,
      memoryPct: this.memory.utilizationPct,
      memoryGb: this.memory.usedGb,
      diskPct: this.disk.utilizationPct,
      diskReadMb: this.disk.readThroughputMb,
      diskWriteMb: this.disk.writeThroughputMb,
      networkInMbps: this.network.incomingMbps,
      networkOutMbps: this.network.outgoingMbps,
      latencyMs: this.network.latencyMs ?? last.latencyMs,
    };
    this.timeSeries = [...this.timeSeries.slice(-7), point];

    return simulateMockLatency(this.buildSnapshot(), 60);
  }

  async simulateCpuSpike(): Promise<ResourceSnapshot> {
    this.cpu = {
      ...this.cpu,
      currentPct: 91,
      averagePct: 74,
      peakPct: 94,
      spikeActive: true,
    };
    this.services = this.services.map((s) =>
      s.service === 'Silver Transformation'
        ? { ...s, cpuPct: 94, status: 'Critical' }
        : s.service === 'Gold Aggregation'
        ? { ...s, cpuPct: 78, status: 'Warning' }
        : s
    );
    const last = this.timeSeries[this.timeSeries.length - 1];
    this.timeSeries = [
      ...this.timeSeries.slice(-7),
      { ...last, time: this.nowLabel().slice(0, 5), cpuPct: 91 },
    ];
    this.alerts = [
      {
        id: `RA-${100 + this.alerts.length + 1}`,
        resource: 'CPU',
        severity: 'Critical',
        message: 'Simulated CPU spike: Cluster CPU jumped to 91% (threshold 85%).',
        timestamp: this.nowLabel(),
      },
      ...this.alerts.filter((a) => !a.message.startsWith('Simulated CPU spike')),
    ];
    aiIntelligenceService.reflectResourceSpike('CPU Utilization', 91);
    auditService.logEvent({
      user: 'System Monitor (Simulated)',
      action: 'CPU spike simulated',
      actionType: 'Detect',
      module: 'Resource Intelligence',
      resource: 'Silver Transformation Compute',
      description: 'Simulated CPU utilization reached 91% (above 85% threshold).',
      status: 'Warning',
    });
    notificationService.pushNotification({
      title: 'CPU usage exceeded threshold (91%)',
      message: 'Simulated CPU spike detected on Silver Transformation compute node.',
      severity: 'critical',
      category: 'Resource Intelligence',
      targetPath: '/resource-intelligence',
    });
    return simulateMockLatency(this.buildSnapshot(), 100);
  }

  async resetCpuSimulation(): Promise<ResourceSnapshot> {
    this.cpu = { ...INITIAL_CPU_STATE };
    this.services = INITIAL_SERVICE_USAGE.map((s) => ({ ...s }));
    this.timeSeries = INITIAL_RESOURCE_TIME_SERIES.map((p) => ({ ...p }));
    this.alerts = this.alerts.filter((a) => !a.message.startsWith('Simulated CPU spike'));
    return simulateMockLatency(this.buildSnapshot(), 80);
  }

  async simulateMemoryPressure(): Promise<ResourceSnapshot> {
    this.memory = {
      totalGb: 16,
      usedGb: 14.6,
      availableGb: 1.4,
      utilizationPct: 91,
      peakGb: 14.9,
      pressureActive: true,
      offendingWorkload: 'Customer Silver Transformation',
    };
    this.services = this.services.map((s) =>
      s.service === 'Silver Transformation'
        ? { ...s, memoryGb: 9.8, status: 'Critical' }
        : s
    );
    const last = this.timeSeries[this.timeSeries.length - 1];
    this.timeSeries = [
      ...this.timeSeries.slice(-7),
      { ...last, time: this.nowLabel().slice(0, 5), memoryPct: 91, memoryGb: 14.6 },
    ];
    this.alerts = [
      {
        id: `RA-${100 + this.alerts.length + 1}`,
        resource: 'Memory',
        severity: 'Critical',
        message:
          'Simulated memory pressure: Customer Silver Transformation climbed to 9.8 GB (cluster 91%).',
        timestamp: this.nowLabel(),
      },
      ...this.alerts.filter((a) => !a.message.startsWith('Simulated memory pressure')),
    ];
    aiIntelligenceService.reflectResourceSpike('Memory Utilization', 91);
    auditService.logEvent({
      user: 'System Monitor (Simulated)',
      action: 'Memory pressure simulated',
      actionType: 'Detect',
      module: 'Resource Intelligence',
      resource: 'Customer Silver Transformation',
      description: 'Simulated memory utilization surged to 91% (14.6 / 16 GB).',
      status: 'Warning',
    });
    notificationService.pushNotification({
      title: 'Memory usage anomaly detected (91%)',
      message: 'Customer Silver Transformation heap utilization jumped to 14.6 GB.',
      severity: 'critical',
      category: 'Resource Intelligence',
      targetPath: '/resource-intelligence',
    });
    return simulateMockLatency(this.buildSnapshot(), 100);
  }

  async resetMemorySimulation(): Promise<ResourceSnapshot> {
    this.memory = { ...INITIAL_MEMORY_STATE };
    this.services = INITIAL_SERVICE_USAGE.map((s) => ({ ...s }));
    this.timeSeries = INITIAL_RESOURCE_TIME_SERIES.map((p) => ({ ...p }));
    this.alerts = this.alerts.filter((a) => !a.message.startsWith('Simulated memory pressure'));
    return simulateMockLatency(this.buildSnapshot(), 80);
  }

  async simulateStorageGrowth(): Promise<ResourceSnapshot> {
    this.disk = {
      totalGb: 500,
      usedGb: 435,
      availableGb: 65,
      utilizationPct: 87,
      readThroughputMb: 340,
      writeThroughputMb: 265,
      growthSimulated: true,
    };
    const last = this.timeSeries[this.timeSeries.length - 1];
    this.timeSeries = [
      ...this.timeSeries.slice(-7),
      {
        ...last,
        time: this.nowLabel().slice(0, 5),
        diskPct: 87,
        diskReadMb: 340,
        diskWriteMb: 265,
      },
    ];
    this.alerts = [
      {
        id: `RA-${100 + this.alerts.length + 1}`,
        resource: 'Disk',
        severity: 'Critical',
        message: 'Simulated storage growth: Disk capacity reached 87% (435 / 500 GB).',
        timestamp: this.nowLabel(),
      },
      ...this.alerts.filter((a) => !a.message.startsWith('Simulated storage growth')),
    ];
    return simulateMockLatency(this.buildSnapshot(), 100);
  }

  async resetStorageSimulation(): Promise<ResourceSnapshot> {
    this.disk = { ...INITIAL_DISK_STATE };
    this.alerts = this.alerts.filter((a) => !a.message.startsWith('Simulated storage growth'));
    return simulateMockLatency(this.buildSnapshot(), 80);
  }

  async simulateNetworkSpike(): Promise<ResourceSnapshot> {
    this.network = {
      incomingMbps: 610,
      outgoingMbps: 340,
      throughputMbps: 950,
      packetLossPct: 1.4,
      latencyMs: 74,
      spikeActive: true,
    };
    const last = this.timeSeries[this.timeSeries.length - 1];
    this.timeSeries = [
      ...this.timeSeries.slice(-7),
      {
        ...last,
        time: this.nowLabel().slice(0, 5),
        networkInMbps: 610,
        networkOutMbps: 340,
        latencyMs: 74,
      },
    ];
    this.alerts = [
      {
        id: `RA-${100 + this.alerts.length + 1}`,
        resource: 'Network',
        severity: 'Warning',
        message: 'Simulated network spike: Throughput surged to 950 Mbps (latency 74 ms).',
        timestamp: this.nowLabel(),
      },
      ...this.alerts.filter((a) => !a.message.startsWith('Simulated network spike')),
    ];
    return simulateMockLatency(this.buildSnapshot(), 100);
  }

  async resetNetworkSimulation(): Promise<ResourceSnapshot> {
    this.network = { ...INITIAL_NETWORK_STATE };
    this.alerts = this.alerts.filter((a) => !a.message.startsWith('Simulated network spike'));
    return simulateMockLatency(this.buildSnapshot(), 80);
  }

  async simulateAnomaly(): Promise<ResourceSnapshot> {
    const timeStr = this.nowLabel().slice(0, 5);
    const nextVal = 92;
    this.anomalySeries = [
      ...this.anomalySeries,
      {
        time: timeStr,
        value: nextVal,
        baseline: 61,
        isAnomaly: true,
        anomalyLabel: 'Simulated Burst Anomaly',
      },
    ];
    const newAnomaly: ResourceAnomaly = {
      id: `AN-${301 + this.anomalies.length}`,
      resource: 'CPU',
      title: 'Simulated Burst Deviation on Compute Node',
      expectedValue: '61% baseline',
      observedValue: `${nextVal}% peak`,
      deviation: '+51%',
      detectedTime: this.nowLabel(),
      severity: 'Critical',
      status: 'Active',
      simulated: true,
    };
    this.anomalies = [newAnomaly, ...this.anomalies];
    return simulateMockLatency(this.buildSnapshot(), 100);
  }

  async updateBottleneckStatus(
    id: string,
    status: BottleneckStatus
  ): Promise<ResourceSnapshot> {
    this.bottlenecks = this.bottlenecks.map((b) => {
      if (b.id === id) {
        return {
          ...b,
          status,
          linkedIncidentId:
            status === 'Incident Created'
              ? b.linkedIncidentId ?? `INC-${4600 + this.bottlenecks.length}`
              : b.linkedIncidentId,
        };
      }
      return b;
    });
    return simulateMockLatency(this.buildSnapshot(), 80);
  }

  async updateAnomalyStatus(id: string, status: AnomalyStatus): Promise<ResourceSnapshot> {
    this.anomalies = this.anomalies.map((a) =>
      a.id === id ? { ...a, status } : a
    );
    return simulateMockLatency(this.buildSnapshot(), 80);
  }

  async applyOptimizationImprovement(resourceType: string): Promise<ResourceSnapshot> {
    if (resourceType === 'Memory' || resourceType === 'Pipeline') {
      this.memory = {
        ...this.memory,
        usedGb: 10.2,
        availableGb: 5.8,
        utilizationPct: 64,
        pressureActive: false,
      };
      this.cpu = {
        ...this.cpu,
        currentPct: Math.max(54, this.cpu.currentPct - 12),
        spikeActive: false,
      };
      this.services = this.services.map((s) =>
        s.service === 'Silver Transformation'
          ? { ...s, cpuPct: 62, memoryGb: 5.0, status: 'Healthy' }
          : s
      );
    } else if (resourceType === 'Compute') {
      this.cpu = {
        ...this.cpu,
        currentPct: 58,
        spikeActive: false,
      };
      this.services = this.services.map((s) =>
        s.service === 'Gold Aggregation' ? { ...s, cpuPct: 58, status: 'Healthy' } : s
      );
    } else if (resourceType === 'Database') {
      this.database = {
        ...this.database,
        activeConnections: 43,
        avgQueryTimeMs: 12,
      };
    } else if (resourceType === 'Storage') {
      this.disk = {
        ...this.disk,
        usedGb: 295,
        availableGb: 205,
        utilizationPct: 59,
        growthSimulated: false,
      };
    }
    return simulateMockLatency(this.buildSnapshot(), 60);
  }

  injectDemoInfraIssue(): void {
    this.cpu = {
      ...this.cpu,
      currentPct: 88,
      averagePct: 76,
      peakPct: 92,
      spikeActive: true,
    };
    this.memory = {
      totalGb: 16,
      usedGb: 14.1,
      availableGb: 1.9,
      utilizationPct: 88,
      peakGb: 14.4,
      pressureActive: true,
      offendingWorkload: 'Customer Silver Transformation',
    };
    this.services = this.services.map((s) =>
      s.service === 'Silver Transformation'
        ? { ...s, cpuPct: 88, memoryGb: 7.0, status: 'Critical' }
        : s
    );
  }

  applyDemoInfraRecovery(): void {
    this.cpu = {
      ...INITIAL_CPU_STATE,
      currentPct: 62,
      averagePct: 58,
      peakPct: 74,
      spikeActive: false,
    };
    this.memory = {
      totalGb: 16,
      usedGb: 10.2,
      availableGb: 5.8,
      utilizationPct: 64,
      peakGb: 11.1,
      pressureActive: false,
      offendingWorkload: 'None (Nominal)',
    };
    this.services = this.services.map((s) =>
      s.service === 'Silver Transformation'
        ? { ...s, cpuPct: 62, memoryGb: 5.0, status: 'Healthy' }
        : s
    );
    this.alerts = this.alerts.filter((a) => !a.message.includes('Simulated'));
  }

  resetAllSimulations(): void {
    this.thresholds = { ...DEFAULT_RESOURCE_THRESHOLDS };
    this.timeSeries = INITIAL_RESOURCE_TIME_SERIES.map((p) => ({ ...p }));
    this.services = INITIAL_SERVICE_USAGE.map((s) => ({ ...s }));
    this.cpu = { ...INITIAL_CPU_STATE };
    this.memory = { ...INITIAL_MEMORY_STATE };
    this.disk = { ...INITIAL_DISK_STATE };
    this.network = { ...INITIAL_NETWORK_STATE };
    this.database = { ...INITIAL_DB_STATE };
    this.workers = {
      ...INITIAL_WORKER_STATE,
      utilizationSeries: INITIAL_WORKER_STATE.utilizationSeries.map((u) => ({ ...u })),
    };
    this.anomalies = INITIAL_RESOURCE_ANOMALIES.map((a) => ({ ...a }));
  }
}

export const resourceMonitoringService = new ResourceMonitoringService();
