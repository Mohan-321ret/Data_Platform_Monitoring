import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/src/components/layout/AppShell';
import { AIIntelligencePage } from '@/src/pages/AIIntelligence/AIIntelligencePage';
import { AuditLogsPage } from '@/src/pages/AuditLogs/AuditLogsPage';
import { DashboardPage } from '@/src/pages/Dashboard/DashboardPage';
import { DataEngineeringPage } from '@/src/pages/DataEngineering/DataEngineeringPage';
import { DataLineagePage } from '@/src/pages/DataLineage/DataLineagePage';
import { DataQualityPage } from '@/src/pages/DataQuality/DataQualityPage';
import { DataSourcesPage } from '@/src/pages/DataSources/DataSourcesPage';
import { IncidentsPage } from '@/src/pages/Incidents/IncidentsPage';
import { PipelineObservabilityPage } from '@/src/pages/PipelineObservability/PipelineObservabilityPage';
import { RecoveryPage } from '@/src/pages/Recovery/RecoveryPage';
import { ReportsPage } from '@/src/pages/Reports/ReportsPage';
import { ResourceIntelligencePage } from '@/src/pages/ResourceIntelligence/ResourceIntelligencePage';
import { ResourceOptimizationPage } from '@/src/pages/ResourceOptimization/ResourceOptimizationPage';
import { RootCauseAnalysisPage } from '@/src/pages/RootCauseAnalysis/RootCauseAnalysisPage';
import { SettingsPage } from '@/src/pages/Settings/SettingsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/data-sources" element={<DataSourcesPage />} />
        <Route path="/data-engineering" element={<DataEngineeringPage />} />
        <Route path="/data-quality" element={<DataQualityPage />} />
        <Route path="/pipeline-observability" element={<PipelineObservabilityPage />} />
        <Route path="/resource-intelligence" element={<ResourceIntelligencePage />} />
        <Route path="/data-lineage" element={<DataLineagePage />} />
        <Route path="/ai-intelligence" element={<AIIntelligencePage />} />
        <Route path="/root-cause-analysis" element={<RootCauseAnalysisPage />} />
        <Route path="/incidents" element={<IncidentsPage />} />
        <Route path="/recovery" element={<RecoveryPage />} />
        <Route path="/resource-optimization" element={<ResourceOptimizationPage />} />
        <Route path="/audit-logs" element={<AuditLogsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
