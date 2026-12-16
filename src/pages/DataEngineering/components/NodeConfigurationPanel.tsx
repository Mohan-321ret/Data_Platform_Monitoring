import { Sliders, Trash2 } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type { MedallionLayer, PipelineNodeConfig } from '@/src/types';
import type { PipelineFlowNode } from './PipelineNode';

interface NodeConfigurationPanelProps {
  selectedNode: PipelineFlowNode | null;
  onUpdateNode: (nodeId: string, patch: Partial<PipelineNodeConfig>) => void;
  onDeleteNode: (nodeId: string) => void;
}

export function NodeConfigurationPanel({
  selectedNode,
  onUpdateNode,
  onDeleteNode,
}: NodeConfigurationPanelProps) {
  if (!selectedNode) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/20 p-6 text-center">
        <Sliders className="mb-2 h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
        <div className="text-xs font-semibold text-[var(--text-primary)]">
          No Node Selected
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          Click any node on the workflow canvas to inspect or edit its properties.
        </p>
      </div>
    );
  }

  const data = selectedNode.data;
  const isStorage =
    data.nodeKind === 'bronze' ||
    data.nodeKind === 'silver' ||
    data.nodeKind === 'gold';

  const update = (patch: Partial<PipelineNodeConfig>) => {
    onUpdateNode(selectedNode.id, patch);
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
          <div>
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Node Configuration
            </div>
            <div className="font-mono text-[11px] text-[var(--text-muted)]">
              ID: {selectedNode.id} · {data.nodeKind}
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            title="Delete selected node"
            aria-label="Delete selected node"
            onClick={() => onDeleteNode(selectedNode.id)}
            className="hover:text-[var(--status-error)]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-[var(--text-secondary)]">
              Node Label
            </label>
            <Input
              value={data.label}
              onChange={(e) => update({ label: e.target.value })}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-[var(--text-secondary)]">
              Subtitle / Summary
            </label>
            <Input
              value={data.subtitle ?? ''}
              onChange={(e) => update({ subtitle: e.target.value })}
            />
          </div>

          {data.nodeKind === 'source' && (
            <>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Source Name
                </label>
                <Input
                  value={data.sourceName ?? ''}
                  onChange={(e) => update({ sourceName: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Source Type
                </label>
                <Input
                  value={data.sourceType ?? ''}
                  onChange={(e) => update({ sourceType: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Dataset
                </label>
                <Input
                  value={data.dataset ?? ''}
                  onChange={(e) => update({ dataset: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Connection Reference
                </label>
                <Input
                  value={data.connectionRef ?? ''}
                  onChange={(e) => update({ connectionRef: e.target.value })}
                />
              </div>
            </>
          )}

          {data.nodeKind === 'transformation' && (
            <>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Transformation Type
                </label>
                <Input
                  value={data.transformationType ?? ''}
                  onChange={(e) => update({ transformationType: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Input Columns
                </label>
                <Input
                  value={data.inputColumns ?? ''}
                  onChange={(e) => update({ inputColumns: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Output Columns
                </label>
                <Input
                  value={data.outputColumns ?? ''}
                  onChange={(e) => update({ outputColumns: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Configuration Options
                </label>
                <Input
                  value={data.configOptions ?? ''}
                  onChange={(e) => update({ configOptions: e.target.value })}
                />
              </div>
            </>
          )}

          {isStorage && (
            <>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Layer Name
                </label>
                <select
                  value={data.layerName ?? 'Bronze'}
                  onChange={(e) => update({ layerName: e.target.value as MedallionLayer })}
                  className="flex h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-sm text-[var(--text-primary)]"
                >
                  <option value="Bronze">Bronze</option>
                  <option value="Silver">Silver</option>
                  <option value="Gold">Gold</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Dataset Name
                </label>
                <Input
                  value={data.datasetName ?? ''}
                  onChange={(e) => update({ datasetName: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                  Write Mode
                </label>
                <select
                  value={data.writeMode ?? 'Append'}
                  onChange={(e) =>
                    update({
                      writeMode: e.target.value as
                        | 'Append'
                        | 'Overwrite'
                        | 'Merge / Upsert',
                    })
                  }
                  className="flex h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-sm text-[var(--text-primary)]"
                >
                  <option value="Append">Append</option>
                  <option value="Merge / Upsert">Merge / Upsert</option>
                  <option value="Overwrite">Overwrite</option>
                </select>
              </div>
            </>
          )}

          {(data.nodeKind === 'ingestion' || data.nodeKind === 'validation') && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                {data.nodeKind === 'validation' ? 'Validation Rule Suite' : 'Ingestion Options'}
              </label>
              <Input
                value={
                  data.nodeKind === 'validation'
                    ? data.ruleSuite ?? ''
                    : data.configOptions ?? ''
                }
                onChange={(e) =>
                  update(
                    data.nodeKind === 'validation'
                      ? { ruleSuite: e.target.value }
                      : { configOptions: e.target.value }
                  )
                }
              />
            </div>
          )}

          {data.nodeKind === 'destination' && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Destination Target
              </label>
              <Input
                value={data.destinationTarget ?? ''}
                onChange={(e) => update({ destinationTarget: e.target.value })}
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onDeleteNode(selectedNode.id)}
          className="w-full text-[var(--status-error)] hover:text-[var(--status-error)]"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Delete Selected Node</span>
        </Button>
      </div>
    </div>
  );
}
