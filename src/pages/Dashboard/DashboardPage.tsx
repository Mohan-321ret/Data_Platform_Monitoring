import { useCallback, useEffect, useState } from 'react';
import { ConfirmationDialog, LoadingState } from '@/src/components/common';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import { dashboardService } from '@/src/services/dashboardService';
import { demoScenarioService } from '@/src/services/demoScenarioService';
import type { CustomDateRange, DashboardSnapshot, DateRangeKey } from '@/src/types';
import { DashboardHeader } from './components/DashboardHeader';
import { DataQualitySection } from './components/DataQualitySection';
import { IncidentsAndActivitySection } from './components/IncidentsAndActivitySection';
import { KpiMetricsGrid } from './components/KpiMetricsGrid';
import { PipelineHealthSection } from './components/PipelineHealthSection';
import { PredictiveIntelligenceSection } from './components/PredictiveIntelligenceSection';
import { ResourceIntelligenceSection } from './components/ResourceIntelligenceSection';
import { TrustScoreSection } from './components/TrustScoreSection';

const RANGE_LABELS: Record<DateRangeKey, string> = {
  '24h': 'Last 24 hours',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  custom: 'Custom range',
};

export function DashboardPage() {
  useDocumentTitle('Enterprise Command Center');

  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [customRange, setCustomRange] = useState<CustomDateRange>({
    startDate: '2026-12-09',
    endDate: '2026-12-16',
  });
  const [refreshCycle, setRefreshCycle] = useState(0);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [demoConfirmOpen, setDemoConfirmOpen] = useState(false);
  const [demoActive, setDemoActive] = useState(() => demoScenarioService.getState().isActive);

  const loadSnapshot = useCallback(
    async (range: DateRangeKey, custom: CustomDateRange, cycle: number) => {
      setIsRefreshing(true);
      try {
        const data = await dashboardService.getDashboardSnapshot(range, custom, cycle);
        setSnapshot(data);
      } finally {
        setIsRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadSnapshot(dateRange, customRange, refreshCycle);
  }, [dateRange, customRange, refreshCycle, loadSnapshot]);

  useEffect(() => {
    return demoScenarioService.subscribe(() => {
      setDemoActive(demoScenarioService.getState().isActive);
      setRefreshCycle((prev) => prev + 1);
    });
  }, []);

  const handleDateRangeChange = (nextRange: DateRangeKey, nextCustom?: CustomDateRange) => {
    if (nextCustom) {
      setCustomRange(nextCustom);
    }
    setDateRange(nextRange);
  };

  const handleRefresh = () => {
    setRefreshCycle((prev) => prev + 1);
  };

  const handleExport = () => {
    if (!snapshot) return;
    const label =
      dateRange === 'custom'
        ? `${customRange.startDate} to ${customRange.endDate}`
        : RANGE_LABELS[dateRange];
    dashboardService.exportDashboardCsv(snapshot, label);
  };

  if (!snapshot) {
    return <LoadingState variant="page" />;
  }

  return (
    <div className="space-y-8 pb-6">
      <DashboardHeader
        dateRange={dateRange}
        customRange={customRange}
        lastUpdated={snapshot.lastUpdated}
        isRefreshing={isRefreshing}
        demoActive={demoActive}
        onRunDemo={() => setDemoConfirmOpen(true)}
        onDateRangeChange={handleDateRangeChange}
        onRefresh={handleRefresh}
        onExport={handleExport}
      />

      {/* Section A: Overall Data Trust Score */}
      <TrustScoreSection data={snapshot.trustScore} />

      {/* Section B: Key Platform Metrics */}
      <KpiMetricsGrid metrics={snapshot.kpis} />

      {/* Section C: Pipeline Health Overview */}
      <PipelineHealthSection
        distribution={snapshot.pipelineDistribution}
        trend={snapshot.pipelineTrend}
        executions={snapshot.pipelineExecutions}
      />

      {/* Section D: Data Quality Overview */}
      <DataQualitySection data={snapshot.dataQuality} />

      {/* Section E: Resource Intelligence Overview */}
      <ResourceIntelligenceSection data={snapshot.resourceIntelligence} />

      {/* Section F: Predictive Intelligence */}
      <PredictiveIntelligenceSection predictions={snapshot.predictions} />

      {/* Sections G & H: Incidents & Alerts + Recent Platform Activity */}
      <IncidentsAndActivitySection
        incidents={snapshot.incidents}
        activities={snapshot.activities}
      />

      <ConfirmationDialog
        open={demoConfirmOpen}
        onOpenChange={setDemoConfirmOpen}
        title="Launch End-to-End Platform Simulation?"
        description="This frontend-only 12-step demo scenario walks through normal operation, simulated data/infrastructure issue injection, ML failure prediction, lineage blast radius, incident INC-1024 triage, RCA, mandatory human approval (Step 9), simulated recovery, and full platform reset/sync. No real databases or clusters are modified."
        confirmLabel="Start 12-Step Demo"
        cancelLabel="Cancel"
        onConfirm={() => {
          void demoScenarioService.startDemo(false);
        }}
      />
    </div>
  );
}
