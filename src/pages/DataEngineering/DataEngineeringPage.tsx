import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  GitBranch,
  History,
  Layers,
  Play,
  Plus,
  Workflow,
  X,
} from 'lucide-react';
import {
  ConfirmationDialog,
  LoadingState,
  PageHeader,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import { ENGINEERING_TREND_7D } from '@/src/mock-data/dataEngineering';
import { dataEngineeringService } from '@/src/services/dataEngineeringService';
import type {
  DataPipeline,
  MedallionDataset,
  MedallionLayer,
  PipelineExecutionRecordDE,
  TransformationTemplate,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { DatasetDetails, type DatasetDetailTab } from './components/DatasetDetails';
import { DatasetTable } from './components/DatasetTable';
import { ExecutionHistory } from './components/ExecutionHistory';
import { MedallionArchitecture } from './components/MedallionArchitecture';
import { OverviewSection } from './components/OverviewSection';
import { PipelineBuilder } from './components/PipelineBuilder';
import { PipelineConfigModal } from './components/PipelineConfigModal';
import { PipelineExecutionPanel } from './components/PipelineExecutionPanel';
import { PipelineTable } from './components/PipelineTable';
import { TransformationLibrary } from './components/TransformationLibrary';

type EngineeringTab = 'overview' | 'datasets' | 'pipelines' | 'builder' | 'execution';

export function DataEngineeringPage() {
  useDocumentTitle('Data Engineering & Medallion Processing');

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<EngineeringTab>('overview');
  const [selectedLayer, setSelectedLayer] = useState<MedallionLayer>('Bronze');

  const [datasets, setDatasets] = useState<MedallionDataset[]>([]);
  const [pipelines, setPipelines] = useState<DataPipeline[]>([]);
  const [executions, setExecutions] = useState<PipelineExecutionRecordDE[]>([]);

  // Modals & Drawers
  const [detailDataset, setDetailDataset] = useState<MedallionDataset | null>(null);
  const [detailTab, setDetailTab] = useState<DatasetDetailTab>('metadata');

  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [editingPipeline, setEditingPipeline] = useState<DataPipeline | null>(null);
  const [deletingPipeline, setDeletingPipeline] = useState<DataPipeline | null>(null);

  // Builder & Transformation Library
  const [pendingTemplate, setPendingTemplate] =
    useState<TransformationTemplate | null>(null);

  // Execution Simulator
  const [confirmRunPipeline, setConfirmRunPipeline] = useState<DataPipeline | null>(
    null
  );
  const [activeRunPipeline, setActiveRunPipeline] = useState<DataPipeline | null>(null);
  const [runRequestNonce, setRunRequestNonce] = useState(0);
  const [simulateFailureMode, setSimulateFailureMode] = useState(false);

  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [dsList, plList, exList] = await Promise.all([
      dataEngineeringService.getDatasets(),
      dataEngineeringService.getPipelines(),
      dataEngineeringService.getExecutionHistory(),
    ]);
    setDatasets(dsList);
    setPipelines(plList);
    setExecutions(exList);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleExploreLayer = (layer: MedallionLayer) => {
    setSelectedLayer(layer);
    setActiveTab('datasets');
  };

  const handleOpenDatasetDetail = (
    dataset: MedallionDataset,
    tab: DatasetDetailTab = 'metadata'
  ) => {
    setDetailDataset(dataset);
    setDetailTab(tab);
  };

  const handleSavePipeline = async (
    payload: Omit<DataPipeline, 'id' | 'lastExecution' | 'successRate'>,
    existingId?: string
  ) => {
    if (existingId) {
      const updated = await dataEngineeringService.updatePipeline(existingId, payload);
      setBannerMessage(`Updated pipeline "${updated.name}".`);
    } else {
      const created = await dataEngineeringService.createPipeline(payload);
      setBannerMessage(`Created pipeline "${created.name}" targeting ${created.targetLayer} layer.`);
    }
    await loadAll();
  };

  const handleDuplicatePipeline = async (pipeline: DataPipeline) => {
    const copy = await dataEngineeringService.duplicatePipeline(pipeline.id);
    await loadAll();
    setBannerMessage(`Duplicated pipeline as "${copy.name}".`);
  };

  const handleConfirmDeletePipeline = async () => {
    if (!deletingPipeline) return;
    const removedName = deletingPipeline.name;
    await dataEngineeringService.deletePipeline(deletingPipeline.id);
    setDeletingPipeline(null);
    await loadAll();
    setBannerMessage(`Deleted pipeline "${removedName}".`);
  };

  const handleConfirmRunPipeline = () => {
    if (!confirmRunPipeline) return;
    setActiveRunPipeline(confirmRunPipeline);
    setConfirmRunPipeline(null);
    setActiveTab('execution');
    setRunRequestNonce((n) => n + 1);
  };

  const handleExecutionCompleted = async (execution: PipelineExecutionRecordDE) => {
    await dataEngineeringService.recordSimulatedExecution(execution);
    await loadAll();
    setBannerMessage(
      `Simulated execution ${execution.id} for "${execution.pipelineName}" finished with status: ${execution.status}.`
    );
  };

  const handleAddTemplateToWorkflow = (template: TransformationTemplate) => {
    setPendingTemplate(template);
    setActiveTab('builder');
    setBannerMessage(`Added "${template.name}" operator node to Visual Pipeline Builder.`);
  };

  if (loading) {
    return <LoadingState variant="page" />;
  }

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
        title="Data Engineering & Medallion Processing"
        description="Orchestrate Bronze, Silver, and Gold medallion pipelines, explore curated datasets, design visual DAG workflows, and simulate ETL executions."
        icon={Workflow}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setActiveTab('builder');
              }}
            >
              <GitBranch className="h-4 w-4" aria-hidden="true" />
              <span>Visual Builder</span>
            </Button>
            <Button
              onClick={() => {
                setEditingPipeline(null);
                setConfigModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create Pipeline</span>
            </Button>
          </div>
        }
      />

      {/* Module Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Data Engineering sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3"
      >
        {[
          { id: 'overview' as const, label: 'Overview & Medallion', icon: Layers },
          { id: 'datasets' as const, label: 'Dataset Explorer', icon: Layers },
          { id: 'pipelines' as const, label: 'Pipelines', icon: Workflow },
          { id: 'builder' as const, label: 'Visual Builder & Library', icon: GitBranch },
          { id: 'execution' as const, label: 'Simulator & History', icon: Play },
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
          <OverviewSection
            pipelines={pipelines}
            executions={executions}
            trend={ENGINEERING_TREND_7D}
          />
          <MedallionArchitecture
            datasets={datasets}
            onExploreLayer={handleExploreLayer}
            onSelectDataset={(ds) => handleOpenDatasetDetail(ds, 'preview')}
          />
        </div>
      )}

      {activeTab === 'datasets' && (
        <DatasetTable
          datasets={datasets}
          selectedLayer={selectedLayer}
          onLayerChange={setSelectedLayer}
          onOpenDetail={handleOpenDatasetDetail}
        />
      )}

      {activeTab === 'pipelines' && (
        <div className="space-y-6">
          <PipelineTable
            pipelines={pipelines}
            onCreatePipeline={() => {
              setEditingPipeline(null);
              setConfigModalOpen(true);
            }}
            onViewPipeline={(pl) => {
              setEditingPipeline(pl);
              setConfigModalOpen(true);
            }}
            onEditPipeline={(pl) => {
              setEditingPipeline(pl);
              setConfigModalOpen(true);
            }}
            onDuplicatePipeline={(pl) => void handleDuplicatePipeline(pl)}
            onDeletePipeline={(pl) => setDeletingPipeline(pl)}
            onRunPipeline={(pl) => setConfirmRunPipeline(pl)}
          />

          <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
            <span className="flex items-center gap-2 text-[var(--text-secondary)]">
              <History className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                Want to inspect past runs or run step-by-step ETL stage simulations?
              </span>
            </span>
            <Button variant="outline" size="sm" onClick={() => setActiveTab('execution')}>
              Open Simulator &amp; History
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'builder' && (
        <div className="space-y-6">
          <PipelineBuilder
            pendingTemplate={pendingTemplate}
            onTemplateConsumed={() => setPendingTemplate(null)}
            onWorkflowSaved={(wfName, nodeCount, edgeCount) =>
              setBannerMessage(
                `Saved workflow "${wfName}" (${nodeCount} nodes, ${edgeCount} edges) in session state.`
              )
            }
          />
          <TransformationLibrary onAddToWorkflow={handleAddTemplateToWorkflow} />
        </div>
      )}

      {activeTab === 'execution' && (
        <div className="space-y-6">
          <PipelineExecutionPanel
            pipelines={pipelines}
            activePipeline={activeRunPipeline}
            runRequestNonce={runRequestNonce}
            simulateFailureMode={simulateFailureMode}
            onToggleFailureMode={setSimulateFailureMode}
            onRequestRun={(pl) => setConfirmRunPipeline(pl)}
            onExecutionCompleted={(ex) => void handleExecutionCompleted(ex)}
          />
          <ExecutionHistory executions={executions} />
        </div>
      )}

      {/* Dataset Details & Preview Modal */}
      <DatasetDetails
        dataset={detailDataset}
        initialTab={detailTab}
        open={Boolean(detailDataset)}
        onOpenChange={(open) => {
          if (!open) setDetailDataset(null);
        }}
      />

      {/* Pipeline Create / Edit Configuration Modal */}
      <PipelineConfigModal
        open={configModalOpen}
        onOpenChange={setConfigModalOpen}
        editingPipeline={editingPipeline}
        onSave={handleSavePipeline}
      />

      {/* Delete Pipeline Confirmation */}
      <ConfirmationDialog
        open={Boolean(deletingPipeline)}
        onOpenChange={(open) => {
          if (!open) setDeletingPipeline(null);
        }}
        title={`Delete "${deletingPipeline?.name ?? ''}"?`}
        description="This removes the pipeline definition from the current frontend session."
        confirmLabel="Delete Pipeline"
        variant="destructive"
        onConfirm={() => void handleConfirmDeletePipeline()}
      />

      {/* Run Pipeline Simulation Confirmation */}
      <ConfirmationDialog
        open={Boolean(confirmRunPipeline)}
        onOpenChange={(open) => {
          if (!open) setConfirmRunPipeline(null);
        }}
        title={`Run simulated pipeline "${confirmRunPipeline?.name ?? ''}"?`}
        description={`This starts a local 8-stage execution simulation targeting ${confirmRunPipeline?.targetLayer ?? ''} (${confirmRunPipeline?.targetDataset ?? ''}). No real ETL jobs or databases are triggered.`}
        confirmLabel="Start Simulation"
        onConfirm={handleConfirmRunPipeline}
      />
    </div>
  );
}
