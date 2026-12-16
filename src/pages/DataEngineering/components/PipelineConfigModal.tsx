import { useEffect, useState } from 'react';
import { Button } from '@/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { Input } from '@/src/components/ui/input';
import { dataSourceService } from '@/src/services/dataSourceService';
import type { DataPipeline, DataSource, MedallionLayer, PipelineStatus } from '@/src/types';

interface PipelineConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingPipeline: DataPipeline | null;
  onSave: (
    payload: Omit<DataPipeline, 'id' | 'lastExecution' | 'successRate'>,
    existingId?: string
  ) => Promise<void>;
}

export function PipelineConfigModal({
  open,
  onOpenChange,
  editingPipeline,
  onSave,
}: PipelineConfigModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sourceSystem, setSourceSystem] = useState('');
  const [sourceDataset, setSourceDataset] = useState('');
  const [targetLayer, setTargetLayer] = useState<MedallionLayer>('Silver');
  const [targetDataset, setTargetDataset] = useState('');
  const [schedule, setSchedule] = useState('Every 30 mins');
  const [retryCount, setRetryCount] = useState('3');
  const [timeoutSeconds, setTimeoutSeconds] = useState('300');
  const [status, setStatus] = useState<PipelineStatus>('Active');
  const [transformationSteps, setTransformationSteps] = useState(
    'Remove Null Values, Remove Duplicates'
  );
  const [validationRules, setValidationRules] = useState(
    'Non-null Primary Key, Schema Contract Check'
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [availableSources, setAvailableSources] = useState<DataSource[]>([]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void dataSourceService.getDataSources().then((list) => {
      if (!cancelled) {
        setAvailableSources(list);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (editingPipeline) {
      setName(editingPipeline.name);
      setDescription(editingPipeline.description);
      setSourceSystem(editingPipeline.sourceSystem);
      setSourceDataset(editingPipeline.sourceDataset);
      setTargetLayer(editingPipeline.targetLayer);
      setTargetDataset(editingPipeline.targetDataset);
      setSchedule(editingPipeline.schedule);
      setRetryCount(String(editingPipeline.retryCount));
      setTimeoutSeconds(String(editingPipeline.timeoutSeconds));
      setStatus(editingPipeline.status);
      setTransformationSteps(editingPipeline.transformationSteps.join(', '));
      setValidationRules(editingPipeline.validationRules.join(', '));
    } else {
      setName('');
      setDescription('');
      setSourceSystem(availableSources[0]?.name ?? 'Customer Database (PostgreSQL)');
      setSourceDataset('public.customers');
      setTargetLayer('Silver');
      setTargetDataset('customer_cleaned');
      setSchedule('Every 30 mins');
      setRetryCount('3');
      setTimeoutSeconds('300');
      setStatus('Active');
      setTransformationSteps('Remove Null Values, Remove Duplicates');
      setValidationRules('Non-null Primary Key, Schema Contract Check');
    }
    setErrors({});
  }, [editingPipeline, open]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Pipeline name is required.';
    if (!description.trim()) next.description = 'Description is required.';
    if (!sourceSystem.trim()) next.sourceSystem = 'Source system is required.';
    if (!sourceDataset.trim()) next.sourceDataset = 'Source dataset is required.';
    if (!targetDataset.trim()) next.targetDataset = 'Target dataset is required.';
    if (!schedule.trim()) next.schedule = 'Execution schedule is required.';

    const retries = Number(retryCount);
    if (Number.isNaN(retries) || retries < 0 || retries > 10) {
      next.retryCount = 'Retry count must be between 0 and 10.';
    }
    const timeout = Number(timeoutSeconds);
    if (Number.isNaN(timeout) || timeout < 30) {
      next.timeoutSeconds = 'Timeout must be at least 30 seconds.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          description: description.trim(),
          sourceSystem: sourceSystem.trim(),
          sourceDataset: sourceDataset.trim(),
          targetLayer,
          targetDataset: targetDataset.trim(),
          schedule: schedule.trim(),
          retryCount: Number(retryCount),
          timeoutSeconds: Number(timeoutSeconds),
          status,
          transformationSteps: transformationSteps
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          validationRules: validationRules
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        editingPipeline?.id
      );
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingPipeline ? 'Edit Pipeline Configuration' : 'Create Data Pipeline'}
          </DialogTitle>
          <DialogDescription>
            Configure source bindings, target Medallion layer, schedule, transformations, and validation rules.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="pl-name" className="text-xs font-medium text-[var(--text-secondary)]">
                Pipeline Name *
              </label>
              <Input
                id="pl-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Customer Silver Enrichment"
              />
              {errors.name && (
                <p className="text-xs text-[var(--status-error)]">{errors.name}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="pl-desc" className="text-xs font-medium text-[var(--text-secondary)]">
                Description *
              </label>
              <Input
                id="pl-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe pipeline processing objectives..."
              />
              {errors.description && (
                <p className="text-xs text-[var(--status-error)]">{errors.description}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pl-src-sys" className="text-xs font-medium text-[var(--text-secondary)]">
                Source System *
              </label>
              <select
                id="pl-src-sys"
                value={sourceSystem}
                onChange={(e) => setSourceSystem(e.target.value)}
                className="flex h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-sm text-[var(--text-primary)]"
              >
                {availableSources.map((src) => (
                  <option key={src.id} value={src.name}>
                    {src.name} ({src.type})
                  </option>
                ))}
                {sourceSystem &&
                  !availableSources.some((s) => s.name === sourceSystem) && (
                    <option value={sourceSystem}>{sourceSystem}</option>
                  )}
              </select>
              {errors.sourceSystem && (
                <p className="text-xs text-[var(--status-error)]">{errors.sourceSystem}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pl-src-ds" className="text-xs font-medium text-[var(--text-secondary)]">
                Source Dataset *
              </label>
              <Input
                id="pl-src-ds"
                value={sourceDataset}
                onChange={(e) => setSourceDataset(e.target.value)}
              />
              {errors.sourceDataset && (
                <p className="text-xs text-[var(--status-error)]">{errors.sourceDataset}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pl-layer" className="text-xs font-medium text-[var(--text-secondary)]">
                Target Layer
              </label>
              <select
                id="pl-layer"
                value={targetLayer}
                onChange={(e) => setTargetLayer(e.target.value as MedallionLayer)}
                className="flex h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-sm text-[var(--text-primary)]"
              >
                <option value="Bronze">Bronze</option>
                <option value="Silver">Silver</option>
                <option value="Gold">Gold</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pl-tgt-ds" className="text-xs font-medium text-[var(--text-secondary)]">
                Target Dataset *
              </label>
              <Input
                id="pl-tgt-ds"
                value={targetDataset}
                onChange={(e) => setTargetDataset(e.target.value)}
              />
              {errors.targetDataset && (
                <p className="text-xs text-[var(--status-error)]">{errors.targetDataset}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pl-sched" className="text-xs font-medium text-[var(--text-secondary)]">
                Execution Schedule *
              </label>
              <Input
                id="pl-sched"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="e.g. Every 15 mins / Daily 02:00 UTC"
              />
              {errors.schedule && (
                <p className="text-xs text-[var(--status-error)]">{errors.schedule}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pl-status" className="text-xs font-medium text-[var(--text-secondary)]">
                Operational Status
              </label>
              <select
                id="pl-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PipelineStatus)}
                className="flex h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-sm text-[var(--text-primary)]"
              >
                <option value="Active">Active</option>
                <option value="Running">Running</option>
                <option value="Paused">Paused</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pl-retries" className="text-xs font-medium text-[var(--text-secondary)]">
                Retry Count
              </label>
              <Input
                id="pl-retries"
                type="number"
                value={retryCount}
                onChange={(e) => setRetryCount(e.target.value)}
              />
              {errors.retryCount && (
                <p className="text-xs text-[var(--status-error)]">{errors.retryCount}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pl-timeout" className="text-xs font-medium text-[var(--text-secondary)]">
                Timeout (seconds)
              </label>
              <Input
                id="pl-timeout"
                type="number"
                value={timeoutSeconds}
                onChange={(e) => setTimeoutSeconds(e.target.value)}
              />
              {errors.timeoutSeconds && (
                <p className="text-xs text-[var(--status-error)]">{errors.timeoutSeconds}</p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="pl-steps" className="text-xs font-medium text-[var(--text-secondary)]">
                Transformation Steps (comma-separated)
              </label>
              <Input
                id="pl-steps"
                value={transformationSteps}
                onChange={(e) => setTransformationSteps(e.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="pl-rules" className="text-xs font-medium text-[var(--text-secondary)]">
                Validation Rules (comma-separated)
              </label>
              <Input
                id="pl-rules"
                value={validationRules}
                onChange={(e) => setValidationRules(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingPipeline
                ? 'Save Changes'
                : 'Create Pipeline'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
