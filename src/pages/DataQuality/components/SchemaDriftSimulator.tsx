import { useEffect, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { ReusableModal } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type { SimulateSchemaChangeInput } from '@/src/services/dataQualityService';
import type { DatasetSchemaIntelligence, QualitySeverity } from '@/src/types';

interface SchemaDriftSimulatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schemas: DatasetSchemaIntelligence[];
  defaultDatasetName?: string;
  onSimulate: (input: SimulateSchemaChangeInput) => Promise<void>;
}

const CHANGE_TYPES: SimulateSchemaChangeInput['changeType'][] = [
  'Column Added',
  'Column Removed',
  'Data Type Changed',
  'Column Renamed',
  'Nullable Constraint Changed',
];

const SEVERITIES: QualitySeverity[] = ['Critical', 'High', 'Medium', 'Low'];

export function SchemaDriftSimulator({
  open,
  onOpenChange,
  schemas,
  defaultDatasetName,
  onSimulate,
}: SchemaDriftSimulatorProps) {
  const [datasetName, setDatasetName] = useState(
    defaultDatasetName ?? schemas[0]?.datasetName ?? 'customer_raw'
  );
  const [changeType, setChangeType] =
    useState<SimulateSchemaChangeInput['changeType']>('Column Added');
  const [columnName, setColumnName] = useState('loyalty_tier');
  const [newDataType, setNewDataType] = useState('VARCHAR(64)');
  const [newColumnName, setNewColumnName] = useState('loyalty_level');
  const [newNullable, setNewNullable] = useState(true);
  const [severity, setSeverity] = useState<QualitySeverity>('Medium');
  const [running, setRunning] = useState(false);

  const selectedSchema =
    schemas.find((s) => s.datasetName === datasetName) ?? schemas[0];

  useEffect(() => {
    if (defaultDatasetName) {
      setDatasetName(defaultDatasetName);
    }
  }, [defaultDatasetName, open]);

  useEffect(() => {
    if (!selectedSchema) return;
    if (changeType === 'Column Added') {
      setColumnName('loyalty_tier');
      setNewDataType('VARCHAR(64)');
      setSeverity('Medium');
    } else {
      const firstEditableCol =
        selectedSchema.currentColumns[1]?.name ??
        selectedSchema.currentColumns[0]?.name ??
        'email';
      setColumnName(firstEditableCol);
      if (changeType === 'Data Type Changed') {
        setNewDataType('VARCHAR(128)');
        setSeverity('Critical');
      } else if (changeType === 'Column Removed') {
        setSeverity('High');
      } else if (changeType === 'Column Renamed') {
        setNewColumnName(`${firstEditableCol}_v2`);
        setSeverity('Medium');
      } else {
        setSeverity('Medium');
      }
    }
  }, [changeType, selectedSchema]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!columnName.trim()) return;
    setRunning(true);
    try {
      await onSimulate({
        datasetName,
        changeType,
        columnName: columnName.trim(),
        newDataType,
        newColumnName,
        newNullable,
        severity,
      });
      onOpenChange(false);
    } finally {
      setRunning(false);
    }
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={onOpenChange}
      title="Simulate Schema Change (Frontend Demo)"
      description="Simulates an upstream schema drift event in local session state, updating the schema diff view and appending an audit event to Drift History."
      maxWidthClass="max-w-lg"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="simulate-schema-form"
            size="sm"
            disabled={running || !columnName.trim()}
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{running ? 'Simulating...' : 'Apply Simulated Change'}</span>
          </Button>
        </div>
      }
    >
      <form
        id="simulate-schema-form"
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-3.5 text-xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Target Dataset</span>
            <select
              value={datasetName}
              onChange={(e) => setDatasetName(e.target.value)}
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            >
              {schemas.map((s) => (
                <option key={s.datasetName} value={s.datasetName}>
                  {s.datasetName} ({s.currentVersion})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Change Type</span>
            <select
              value={changeType}
              onChange={(e) =>
                setChangeType(e.target.value as SimulateSchemaChangeInput['changeType'])
              }
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            >
              {CHANGE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">
              {changeType === 'Column Added' ? 'New Column Name *' : 'Target Column *'}
            </span>
            {changeType === 'Column Added' ? (
              <Input
                value={columnName}
                onChange={(e) => setColumnName(e.target.value)}
                placeholder="e.g. loyalty_tier"
                className="font-mono"
                required
              />
            ) : (
              <select
                value={columnName}
                onChange={(e) => setColumnName(e.target.value)}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono text-xs text-[var(--text-primary)]"
              >
                {selectedSchema?.currentColumns
                  .filter((c) => c.changeTag !== 'Column Removed')
                  .map((col) => (
                    <option key={col.name} value={col.name}>
                      {col.name} ({col.dataType})
                    </option>
                  ))}
              </select>
            )}
          </label>

          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Severity</span>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as QualitySeverity)}
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        {(changeType === 'Column Added' || changeType === 'Data Type Changed') && (
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">
              {changeType === 'Column Added' ? 'Column Data Type' : 'New Data Type'}
            </span>
            <Input
              value={newDataType}
              onChange={(e) => setNewDataType(e.target.value)}
              placeholder="e.g. VARCHAR(64) or DECIMAL(12,2)"
              className="font-mono"
            />
          </label>
        )}

        {changeType === 'Column Renamed' && (
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">New Column Name</span>
            <Input
              value={newColumnName}
              onChange={(e) => setNewColumnName(e.target.value)}
              placeholder="e.g. contact_email"
              className="font-mono"
            />
          </label>
        )}

        {(changeType === 'Column Added' ||
          changeType === 'Nullable Constraint Changed') && (
          <label className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              checked={newNullable}
              onChange={(e) => setNewNullable(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--border-subtle)] accent-[var(--accent-primary)]"
            />
            <span className="text-[var(--text-primary)]">
              Allow NULL values (Nullable constraint)
            </span>
          </label>
        )}
      </form>
    </ReusableModal>
  );
}
