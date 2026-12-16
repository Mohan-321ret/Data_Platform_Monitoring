import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  BrainCircuit,
  Cpu,
  Info,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { LoadingState, PageHeader } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import {
  aiIntelligenceService,
  type AIIntelligenceSnapshot,
} from '@/src/services/aiIntelligenceService';
import type { MLAnomalyStatus, PredictionStatus } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { AIOverview } from './components/AIOverview';
import { AnomalyDetectionPanel } from './components/AnomalyDetectionPanel';
import { ModelRegistryPanel } from './components/ModelRegistryPanel';
import { PredictiveForecastsPanel } from './components/PredictiveForecastsPanel';

type AITab = 'overview' | 'predictions' | 'anomalies' | 'models';

const TABS: Array<{ id: AITab; label: string; icon: typeof BrainCircuit }> = [
  { id: 'overview', label: 'Overview & Horizon', icon: Activity },
  { id: 'predictions', label: 'Predictive Forecasts', icon: Sparkles },
  { id: 'anomalies', label: 'Anomaly Detection', icon: ShieldAlert },
  { id: 'models', label: 'Models & Drift', icon: Cpu },
];

export function AIIntelligencePage() {
  useDocumentTitle('AI Intelligence Center');
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AITab>('overview');
  const [snapshot, setSnapshot] = useState<AIIntelligenceSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadSnapshot = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const next = await aiIntelligenceService.getSnapshot();
      setSnapshot(next);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot(false);
  }, [loadSnapshot]);

  const handleUpdatePredictionStatus = async (
    id: string,
    status: PredictionStatus
  ) => {
    const next = await aiIntelligenceService.updatePredictionStatus(id, status);
    setSnapshot(next);
    setNotice(`Forecast ${id} marked as ${status}.`);
  };

  const handleUpdateAnomalyStatus = async (
    id: string,
    status: MLAnomalyStatus
  ) => {
    const next = await aiIntelligenceService.updateAnomalyStatus(id, status);
    setSnapshot(next);
    setNotice(`Anomaly ${id} updated to ${status}.`);
  };

  const handleRetrainModel = async (modelId: string) => {
    const next = await aiIntelligenceService.retrainModel(modelId);
    setSnapshot(next);
    setNotice(`Simulated incremental retraining completed for model ${modelId}.`);
  };

  const handleNavigateRoute = (path: string, incidentId?: string) => {
    if (path === '/root-cause-analysis' && incidentId) {
      navigate(`/root-cause-analysis?incident=${encodeURIComponent(incidentId)}`);
      return;
    }
    navigate(path);
  };

  if (loading || !snapshot) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="AI Intelligence Center"
          description="Adaptive machine learning control center managing anomaly detection models, drift baselines, and predictive failure forecasts."
          icon={BrainCircuit}
        />
        <LoadingState variant="page" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="AI Intelligence Center"
        description="Adaptive machine learning control center managing anomaly detection models, drift baselines, and predictive failure forecasts."
        icon={BrainCircuit}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={refreshing}
              onClick={() => void loadSnapshot(true)}
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')}
                aria-hidden="true"
              />
              <span>{refreshing ? 'Refreshing...' : 'Refresh Telemetry'}</span>
            </Button>
            <Button
              size="sm"
              onClick={() => navigate('/root-cause-analysis')}
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Root Cause Analysis</span>
            </Button>
          </>
        }
      />

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Simulated ML inference baseline: forecasts, feature attributions, and drift PSI values represent deterministic mock model telemetry prepared for future MLflow / SageMaker integration.
        </span>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-medium text-emerald-200 underline hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="AI Intelligence Center Sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-2"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/40'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] border border-transparent'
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
          <AIOverview
            kpis={snapshot.kpis}
            performance14d={snapshot.performance14d}
            riskHorizon24h={snapshot.riskHorizon24h}
          />
          <PredictiveForecastsPanel
            predictions={snapshot.predictions}
            onUpdateStatus={handleUpdatePredictionStatus}
            onNavigateRoute={handleNavigateRoute}
          />
        </div>
      )}

      {activeTab === 'predictions' && (
        <PredictiveForecastsPanel
          predictions={snapshot.predictions}
          onUpdateStatus={handleUpdatePredictionStatus}
          onNavigateRoute={handleNavigateRoute}
        />
      )}

      {activeTab === 'anomalies' && (
        <AnomalyDetectionPanel
          anomalies={snapshot.anomalies}
          series={snapshot.anomalySeries}
          onUpdateStatus={handleUpdateAnomalyStatus}
          onEscalateToRCA={(incidentId) =>
            handleNavigateRoute('/root-cause-analysis', incidentId)
          }
        />
      )}

      {activeTab === 'models' && (
        <ModelRegistryPanel
          models={snapshot.models}
          onRetrainModel={handleRetrainModel}
        />
      )}
    </div>
  );
}
