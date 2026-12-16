import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FlaskConical,
  GitCompare,
  Layers,
  Plus,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { LoadingState, PageHeader } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import {
  dataQualityService,
  type SimulateSchemaChangeInput,
} from '@/src/services/dataQualityService';
import type {
  AlertWorkflowStatus,
  DatasetProfile,
  DatasetQualityRecord,
  DatasetSchemaIntelligence,
  FailureWorkflowStatus,
  QualityAlert,
  QualityDimensionDetail,
  QualityDistributionBucket,
  QualityFailure,
  QualityOverviewMetrics,
  QualityRule,
  QualityModuleTrendPoint,
  SchemaDriftEvent,
  SchemaDriftStatus,
  TrustScoreSummary,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { CreateQualityRuleModal } from './components/CreateQualityRuleModal';
import { DataProfiling } from './components/DataProfiling';
import { DatasetQualityDetailsModal } from './components/DatasetQualityDetailsModal';
import { DatasetQualityTable } from './components/DatasetQualityTable';
import { DataTrustScore } from './components/DataTrustScore';
import { QualityAlerts } from './components/QualityAlerts';
import { QualityDimensions } from './components/QualityDimensions';
import { QualityFailureDetails } from './components/QualityFailureDetails';
import { QualityFailureTable } from './components/QualityFailureTable';
import { QualityOverview } from './components/QualityOverview';
import { QualityRulesTable } from './components/QualityRulesTable';
import { SchemaComparison } from './components/SchemaComparison';
import { SchemaDriftSimulator } from './components/SchemaDriftSimulator';
import { SchemaHistory } from './components/SchemaHistory';

type QualityTab =
  | 'overview'
  | 'datasets'
  | 'profiling'
  | 'rules'
  | 'schema'
  | 'alerts';

export function DataQualityPage() {
  useDocumentTitle('Data Quality & Schema Intelligence');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<QualityTab>('overview');

  const [metrics, setMetrics] = useState<QualityOverviewMetrics | null>(null);
  const [trend30d, setTrend30d] = useState<QualityModuleTrendPoint[]>([]);
  const [distribution, setDistribution] = useState<QualityDistributionBucket[]>([]);
  const [trustSummary, setTrustSummary] = useState<TrustScoreSummary | null>(null);

  const [datasets, setDatasets] = useState<DatasetQualityRecord[]>([]);
  const [dimensions, setDimensions] = useState<QualityDimensionDetail[]>([]);
  const [profiles, setProfiles] = useState<DatasetProfile[]>([]);
  const [rules, setRules] = useState<QualityRule[]>([]);
  const [failures, setFailures] = useState<QualityFailure[]>([]);
  const [schemas, setSchemas] = useState<DatasetSchemaIntelligence[]>([]);
  const [driftHistory, setDriftHistory] = useState<SchemaDriftEvent[]>([]);
  const [alerts, setAlerts] = useState<QualityAlert[]>([]);

  // Cross-tab context & modals
  const [inspectingDataset, setInspectingDataset] =
    useState<DatasetQualityRecord | null>(null);
  const [profilingDatasetName, setProfilingDatasetName] = useState<string>('customer_cleaned');
  const [schemaDatasetName, setSchemaDatasetName] = useState<string>('customer_raw');

  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<QualityRule | null>(null);
  const [selectedFailure, setSelectedFailure] = useState<QualityFailure | null>(null);

  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [simulatorTargetDataset, setSimulatorTargetDataset] = useState<string>('customer_raw');
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [
      overviewRes,
      datasetList,
      dimensionList,
      profileList,
      ruleList,
      failureList,
      schemaList,
      driftList,
      alertList,
    ] = await Promise.all([
      dataQualityService.getOverview(),
      dataQualityService.getDatasets(),
      dataQualityService.getDimensions(),
      dataQualityService.getProfiles(),
      dataQualityService.getRules(),
      dataQualityService.getFailures(),
      dataQualityService.getSchemas(),
      dataQualityService.getDriftHistory(),
      dataQualityService.getAlerts(),
    ]);

    setMetrics(overviewRes.metrics);
    setTrend30d(overviewRes.trend30d);
    setDistribution(overviewRes.distribution);
    setTrustSummary(overviewRes.trustSummary);

    setDatasets(datasetList);
    setDimensions(dimensionList);
    setProfiles(profileList);
    setRules(ruleList);
    setFailures(failureList);
    setSchemas(schemaList);
    setDriftHistory(driftList);
    setAlerts(alertList);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
    setBannerMessage('Refreshed data quality telemetry and schema drift snapshots.');
  };

  const handleExportReport = () => {
    if (!metrics || !trustSummary) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      metrics,
      trustSummary,
      datasets: datasets.map((d) => ({
        datasetName: d.datasetName,
        layer: d.layer,
        qualityScore: d.qualityScore,
        tier: d.tier,
        failedRuleCount: d.failedRuleCount,
      })),
      openFailures: failures.filter((f) => f.status !== 'Resolved').length,
      driftEvents: driftHistory.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'data-quality-intelligence-report.json';
    link.click();
    URL.revokeObjectURL(url);
    setBannerMessage('Exported Data Quality & Schema Intelligence report JSON.');
  };

  const handleSaveRule = async (
    payload: Omit<
      QualityRule,
      'id' | 'lastStatus' | 'passRate' | 'passedCount' | 'failedCount' | 'lastRunAt'
    >,
    existingId?: string
  ) => {
    if (existingId) {
      const updated = await dataQualityService.updateRule(existingId, payload);
      setBannerMessage(`Updated quality rule "${updated.name}".`);
    } else {
      const created = await dataQualityService.createRule(payload);
      setBannerMessage(`Created quality rule "${created.name}" on ${created.datasetName}.`);
    }
    await loadAll();
  };

  const handleToggleRule = async (rule: QualityRule) => {
    const updated = await dataQualityService.toggleRuleEnabled(rule.id);
    await loadAll();
    setBannerMessage(
      `${updated.enabled ? 'Enabled' : 'Disabled'} quality rule "${updated.name}".`
    );
  };

  const handleDeleteRule = async (rule: QualityRule) => {
    await dataQualityService.deleteRule(rule.id);
    await loadAll();
    setBannerMessage(`Deleted quality rule "${rule.name}".`);
  };

  const handleRunRuleCheck = async (rule: QualityRule) => {
    const result = await dataQualityService.runSimulatedRuleCheck(rule.id);
    await loadAll();
    setBannerMessage(
      `Simulated check for "${rule.name}" completed: ${result.status} (${result.passRate.toFixed(2)}% pass).`
    );
    return result;
  };

  const handleUpdateFailureStatus = async (id: string, status: FailureWorkflowStatus) => {
    const updated = await dataQualityService.updateFailureStatus(id, status);
    await loadAll();
    if (selectedFailure?.id === id) {
      setSelectedFailure(updated);
    }
    setBannerMessage(`Failure ${updated.id} moved to "${updated.status}".`);
  };

  const handleAssignFailureOwner = async (id: string, owner: string) => {
    const updated = await dataQualityService.assignFailureOwner(id, owner);
    await loadAll();
    if (selectedFailure?.id === id) {
      setSelectedFailure(updated);
    }
    setBannerMessage(`Assigned ${updated.id} to ${updated.owner}.`);
  };

  const handleSimulateSchemaChange = async (input: SimulateSchemaChangeInput) => {
    const { schema, event } = await dataQualityService.simulateSchemaChange(input);
    setSchemaDatasetName(schema.datasetName);
    setActiveTab('schema');
    await loadAll();
    setBannerMessage(
      `Simulated ${event.changeType} on ${event.datasetName}.${event.columnName} (${schema.currentVersion}).`
    );
  };

  const handleUpdateDriftStatus = async (id: string, status: SchemaDriftStatus) => {
    const updated = await dataQualityService.updateDriftEventStatus(id, status);
    await loadAll();
    setBannerMessage(
      `Schema drift event ${updated.id} updated to "${updated.status}"${
        updated.linkedIncidentId ? ` (${updated.linkedIncidentId})` : ''
      }.`
    );
  };

  const handleDatasetDriftAction = async (
    datasetName: string,
    status: SchemaDriftStatus
  ) => {
    const matching = driftHistory.find(
      (e) => e.datasetName === datasetName && e.status === 'Pending Review'
    ) ?? driftHistory.find((e) => e.datasetName === datasetName);

    if (matching) {
      await handleUpdateDriftStatus(matching.id, status);
    } else {
      setBannerMessage(`Recorded "${status}" decision for ${datasetName} schema state.`);
    }
  };

  const handleUpdateAlertStatus = async (id: string, status: AlertWorkflowStatus) => {
    const updated = await dataQualityService.updateAlertStatus(id, status);
    await loadAll();
    setBannerMessage(`Quality alert ${updated.id} marked "${updated.status}".`);
  };

  if (loading || !metrics || !trustSummary) {
    return <LoadingState variant="page" />;
  }

  const activeAlertCount = alerts.filter((a) => a.status !== 'Resolved').length;
  const openFailureCount = failures.filter((f) => f.status !== 'Resolved').length;
  const pendingDriftCount = driftHistory.filter((d) => d.status === 'Pending Review').length;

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
        title="Data Quality & Schema Intelligence"
        description="Monitor multi-dimensional dataset reliability, profile column distributions, enforce validation rules, investigate failures, and detect schema drift."
        icon={ShieldCheck}
        actions={
          <div className="flex flex-wrap items-center gap-2">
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
            <Button variant="outline" size="sm" onClick={handleExportReport}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Report</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSimulatorTargetDataset(schemaDatasetName);
                setSimulatorOpen(true);
              }}
            >
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Simulate Drift</span>
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditingRule(null);
                setRuleModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create Rule</span>
            </Button>
          </div>
        }
      />

      {/* Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Data Quality sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3"
      >
        {[
          { id: 'overview' as const, label: 'Overview & Trust Score', icon: ShieldCheck },
          { id: 'datasets' as const, label: 'Dataset Explorer & Dimensions', icon: Layers },
          { id: 'profiling' as const, label: 'Data Profiling', icon: BarChart3 },
          {
            id: 'rules' as const,
            label: `Rules & Failures (${openFailureCount})`,
            icon: ClipboardCheck,
          },
          {
            id: 'schema' as const,
            label: `Schema Intelligence (${pendingDriftCount})`,
            icon: GitCompare,
          },
          {
            id: 'alerts' as const,
            label: `Quality Alerts (${activeAlertCount})`,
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
          <QualityOverview
            metrics={metrics}
            trend30d={trend30d}
            distribution={distribution}
          />
          <DataTrustScore
            trustSummary={trustSummary}
            trend30d={trend30d}
            datasets={datasets}
            onInspectDataset={setInspectingDataset}
          />
        </div>
      )}

      {activeTab === 'datasets' && (
        <div className="space-y-8">
          <QualityDimensions dimensions={dimensions} />
          <DatasetQualityTable
            datasets={datasets}
            onInspectDataset={setInspectingDataset}
          />
        </div>
      )}

      {activeTab === 'profiling' && (
        <DataProfiling
          profiles={profiles}
          initialDatasetName={profilingDatasetName}
        />
      )}

      {activeTab === 'rules' && (
        <div className="space-y-8">
          <QualityRulesTable
            rules={rules}
            datasetNames={datasets.map((d) => d.datasetName)}
            onCreateRule={() => {
              setEditingRule(null);
              setRuleModalOpen(true);
            }}
            onEditRule={(rule) => {
              setEditingRule(rule);
              setRuleModalOpen(true);
            }}
            onToggleRule={handleToggleRule}
            onDeleteRule={handleDeleteRule}
            onRunRuleCheck={handleRunRuleCheck}
          />
          <QualityFailureTable
            failures={failures}
            onInspectFailure={setSelectedFailure}
            onUpdateStatus={handleUpdateFailureStatus}
            onAssignOwner={handleAssignFailureOwner}
          />
        </div>
      )}

      {activeTab === 'schema' && (
        <div className="space-y-8">
          <SchemaComparison
            schemas={schemas}
            selectedDatasetName={schemaDatasetName}
            onSelectDatasetName={setSchemaDatasetName}
            onOpenSimulator={(name) => {
              setSimulatorTargetDataset(name);
              setSimulatorOpen(true);
            }}
            onAcknowledgeDatasetDrift={(name) =>
              handleDatasetDriftAction(name, 'Acknowledged')
            }
            onMarkExpectedDatasetDrift={(name) =>
              handleDatasetDriftAction(name, 'Marked Expected')
            }
            onCreateIncidentForDataset={(name) =>
              handleDatasetDriftAction(name, 'Incident Created')
            }
          />
          <SchemaHistory
            events={driftHistory}
            onUpdateStatus={handleUpdateDriftStatus}
          />
        </div>
      )}

      {activeTab === 'alerts' && (
        <QualityAlerts
          alerts={alerts}
          onUpdateStatus={handleUpdateAlertStatus}
        />
      )}

      {/* Dataset Diagnostics Modal */}
      <DatasetQualityDetailsModal
        dataset={inspectingDataset}
        open={Boolean(inspectingDataset)}
        onOpenChange={(open) => {
          if (!open) setInspectingDataset(null);
        }}
        onOpenProfiling={(dsName) => {
          if (profiles.some((p) => p.datasetName === dsName)) {
            setProfilingDatasetName(dsName);
          } else {
            setProfilingDatasetName('customer_cleaned');
          }
          setActiveTab('profiling');
        }}
        onOpenSchema={(dsName) => {
          if (schemas.some((s) => s.datasetName === dsName)) {
            setSchemaDatasetName(dsName);
          }
          setActiveTab('schema');
        }}
      />

      {/* Create / Edit Rule Modal */}
      <CreateQualityRuleModal
        open={ruleModalOpen}
        onOpenChange={setRuleModalOpen}
        editingRule={editingRule}
        datasetNames={datasets.map((d) => d.datasetName)}
        onSave={handleSaveRule}
      />

      {/* Failure Investigation Details Modal */}
      <QualityFailureDetails
        failure={selectedFailure}
        open={Boolean(selectedFailure)}
        onOpenChange={(open) => {
          if (!open) setSelectedFailure(null);
        }}
        onUpdateStatus={handleUpdateFailureStatus}
        onAssignOwner={handleAssignFailureOwner}
      />

      {/* Simulate Schema Change Modal */}
      <SchemaDriftSimulator
        open={simulatorOpen}
        onOpenChange={setSimulatorOpen}
        schemas={schemas}
        defaultDatasetName={simulatorTargetDataset}
        onSimulate={handleSimulateSchemaChange}
      />
    </div>
  );
}
