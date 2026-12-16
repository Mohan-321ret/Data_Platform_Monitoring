import { useEffect, useState } from 'react';
import { ReusableModal } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type {
  QualityDimensionKey,
  QualityRule,
  QualityRuleType,
  QualitySeverity,
} from '@/src/types';

interface CreateQualityRuleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRule: QualityRule | null;
  datasetNames: string[];
  onSave: (
    payload: Omit<
      QualityRule,
      'id' | 'lastStatus' | 'passRate' | 'passedCount' | 'failedCount' | 'lastRunAt'
    >,
    existingId?: string
  ) => Promise<void>;
}

const RULE_TYPES: QualityRuleType[] = [
  'Not Null',
  'Unique',
  'Regex / Format',
  'Range',
  'Accepted Values',
  'Referential Integrity',
  'Freshness',
  'Custom Expression',
];

const DIMENSIONS: Array<{ value: QualityDimensionKey; label: string }> = [
  { value: 'completeness', label: 'Completeness' },
  { value: 'uniqueness', label: 'Uniqueness' },
  { value: 'validity', label: 'Validity' },
  { value: 'consistency', label: 'Consistency' },
  { value: 'freshness', label: 'Freshness' },
];

const SEVERITIES: QualitySeverity[] = ['Critical', 'High', 'Medium', 'Low'];

export function CreateQualityRuleModal({
  open,
  onOpenChange,
  editingRule,
  datasetNames,
  onSave,
}: CreateQualityRuleModalProps) {
  const [name, setName] = useState('');
  const [datasetName, setDatasetName] = useState(datasetNames[0] ?? 'customer_raw');
  const [columnName, setColumnName] = useState('');
  const [ruleType, setRuleType] = useState<QualityRuleType>('Not Null');
  const [dimension, setDimension] = useState<QualityDimensionKey>('completeness');
  const [expression, setExpression] = useState('');
  const [thresholdPct, setThresholdPct] = useState('99.0');
  const [severity, setSeverity] = useState<QualitySeverity>('High');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingRule) {
      setName(editingRule.name);
      setDatasetName(editingRule.datasetName);
      setColumnName(editingRule.columnName);
      setRuleType(editingRule.ruleType);
      setDimension(editingRule.dimension);
      setExpression(editingRule.expression);
      setThresholdPct(String(editingRule.thresholdPct));
      setSeverity(editingRule.severity);
      setDescription(editingRule.description);
    } else {
      setName('');
      setDatasetName(datasetNames[0] ?? 'customer_raw');
      setColumnName('email');
      setRuleType('Not Null');
      setDimension('completeness');
      setExpression('email IS NOT NULL');
      setThresholdPct('99.0');
      setSeverity('High');
      setDescription('');
    }
  }, [editingRule, datasetNames, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !columnName.trim() || !expression.trim()) return;
    setSubmitting(true);
    try {
      await onSave(
        {
          name: name.trim(),
          datasetName,
          columnName: columnName.trim(),
          ruleType,
          dimension,
          expression: expression.trim(),
          thresholdPct: Math.min(100, Math.max(0, Number(thresholdPct) || 99)),
          severity,
          enabled: editingRule ? editingRule.enabled : true,
          description:
            description.trim() ||
            `Enforces ${ruleType} rule on ${datasetName}.${columnName.trim()}`,
        },
        editingRule?.id
      );
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={onOpenChange}
      title={editingRule ? `Edit Rule: ${editingRule.name}` : 'Create Data Quality Rule'}
      description="Define rule assertion logic, target dataset, dimension mapping, and alert severity."
      maxWidthClass="max-w-xl"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="quality-rule-form"
            size="sm"
            disabled={submitting || !name.trim() || !columnName.trim() || !expression.trim()}
          >
            {submitting ? 'Saving...' : editingRule ? 'Save Changes' : 'Create Rule'}
          </Button>
        </div>
      }
    >
      <form id="quality-rule-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Rule Name *</span>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. email Valid Format"
              required
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Target Dataset *</span>
            <select
              value={datasetName}
              onChange={(e) => setDatasetName(e.target.value)}
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
            >
              {datasetNames.map((ds) => (
                <option key={ds} value={ds}>
                  {ds}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Column Name *</span>
            <Input
              value={columnName}
              onChange={(e) => setColumnName(e.target.value)}
              placeholder="e.g. sales_amount"
              required
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Rule Type</span>
            <select
              value={ruleType}
              onChange={(e) => setRuleType(e.target.value as QualityRuleType)}
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
            >
              {RULE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Dimension</span>
            <select
              value={dimension}
              onChange={(e) => setDimension(e.target.value as QualityDimensionKey)}
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
            >
              {DIMENSIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-medium text-[var(--text-secondary)]">Rule Expression *</span>
          <Input
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            placeholder="e.g. sales_amount > 0"
            className="font-mono"
            required
          />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Pass Threshold (%)</span>
            <Input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={thresholdPct}
              onChange={(e) => setThresholdPct(e.target.value)}
              className="font-mono"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Severity</span>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as QualitySeverity)}
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-medium text-[var(--text-secondary)]">Description</span>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Business justification and remediation guidance"
          />
        </label>
      </form>
    </ReusableModal>
  );
}
