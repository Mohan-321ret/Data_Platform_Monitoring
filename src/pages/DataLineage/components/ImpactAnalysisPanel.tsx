import { useEffect, useState } from 'react';
import { Info, Play, Sparkles } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { IMPACT_SCENARIO_PRESETS } from '@/src/mock-data/lineage';
import type { AnalyzeImpactInput } from '@/src/services/impactAnalysisService';
import type {
  ImpactAnalysisResult,
  ImpactTriggerType,
  LineageEdgeRecord,
  LineageNodeRecord,
} from '@/src/types';
import { ImpactResults } from './ImpactResults';

interface ImpactAnalysisPanelProps {
  nodes: LineageNodeRecord[];
  edges: LineageEdgeRecord[];
  initialNodeId?: string | null;
  activeResult: ImpactAnalysisResult | null;
  onRunAnalysis: (input: AnalyzeImpactInput) => Promise<void>;
  onExportReport: (result: ImpactAnalysisResult) => void;
  onViewLineageNode: (nodeId: string) => void;
  onCreateIncident: (result: ImpactAnalysisResult) => void;
  onCloseAnalysis: () => void;
}

const TRIGGER_TYPES: Array<{ value: ImpactTriggerType; label: string }> = [
  { value: 'dataset', label: 'Dataset' },
  { value: 'pipeline', label: 'Pipeline' },
  { value: 'source', label: 'Source System' },
  { value: 'schema_change', label: 'Schema Change Event' },
  { value: 'quality_failure', label: 'Data Quality Failure' },
];

export function ImpactAnalysisPanel({
  nodes,
  edges,
  initialNodeId,
  activeResult,
  onRunAnalysis,
  onExportReport,
  onViewLineageNode,
  onCreateIncident,
  onCloseAnalysis,
}: ImpactAnalysisPanelProps) {
  const [triggerType, setTriggerType] = useState<ImpactTriggerType>('schema_change');
  const [targetNodeId, setTargetNodeId] = useState<string>(
    initialNodeId ?? 'ds-customer-raw'
  );
  const [issueSummary, setIssueSummary] = useState<string>(
    IMPACT_SCENARIO_PRESETS[0].issueSummary
  );
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (initialNodeId) {
      setTargetNodeId(initialNodeId);
      const matchedNode = nodes.find((n) => n.id === initialNodeId);
      if (matchedNode?.category === 'pipeline') {
        setTriggerType('pipeline');
      } else if (matchedNode?.category === 'source') {
        setTriggerType('source');
      }
      if (matchedNode) {
        setIssueSummary(
          `Simulated downstream impact check originating at ${matchedNode.label}.`
        );
      }
    }
  }, [initialNodeId, nodes]);

  const candidateNodes = nodes.filter((n) => n.category !== 'consumer');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    try {
      await onRunAnalysis({ targetNodeId, triggerType, issueSummary });
    } finally {
      setRunning(false);
    }
  };

  const handlePresetClick = async (presetId: string) => {
    const preset = IMPACT_SCENARIO_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setTriggerType(preset.triggerType);
    setTargetNodeId(preset.targetNodeId);
    setIssueSummary(preset.issueSummary);
    setRunning(true);
    try {
      await onRunAnalysis({
        targetNodeId: preset.targetNodeId,
        triggerType: preset.triggerType,
        issueSummary: preset.issueSummary,
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <section aria-labelledby="dl-impact-heading" className="space-y-6">
      <div>
        <h2
          id="dl-impact-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Impact Analysis Engine
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Simulate upstream failures, schema drift, or quality regressions to evaluate downstream blast radius across datasets, pipelines, and BI consumers.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Simulated traversal notice: Impact chains are computed deterministically over predefined mock dependency relationships rather than a live graph database or AI model.
        </span>
      </div>

      {/* Quick Scenario Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Quick Scenarios:</span>
        </span>
        {IMPACT_SCENARIO_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            variant="outline"
            size="sm"
            onClick={() => void handlePresetClick(preset.id)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      {/* Impact Configuration Form */}
      <form
        onSubmit={(e) => void handleAnalyze(e)}
        className="grid grid-cols-1 gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 md:grid-cols-12 text-xs"
      >
        <label className="block space-y-1 md:col-span-3">
          <span className="font-medium text-[var(--text-secondary)]">Trigger Category</span>
          <select
            value={triggerType}
            onChange={(e) => setTriggerType(e.target.value as ImpactTriggerType)}
            className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
          >
            {TRIGGER_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1 md:col-span-4">
          <span className="font-medium text-[var(--text-secondary)]">
            Target Source, Dataset, or Pipeline
          </span>
          <select
            value={targetNodeId}
            onChange={(e) => setTargetNodeId(e.target.value)}
            className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
          >
            {candidateNodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label} ({n.layerLabel})
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1 md:col-span-3">
          <span className="font-medium text-[var(--text-secondary)]">Issue / Change Summary</span>
          <Input
            value={issueSummary}
            onChange={(e) => setIssueSummary(e.target.value)}
            placeholder="Describe schema or quality change..."
          />
        </label>

        <div className="flex items-end md:col-span-2">
          <Button type="submit" className="w-full" disabled={running}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{running ? 'Analyzing...' : 'Analyze Impact'}</span>
          </Button>
        </div>
      </form>

      {activeResult && (
        <ImpactResults
          result={activeResult}
          nodes={nodes}
          edges={edges}
          onExportReport={onExportReport}
          onViewLineageNode={onViewLineageNode}
          onCreateIncident={onCreateIncident}
          onCloseAnalysis={onCloseAnalysis}
        />
      )}
    </section>
  );
}
