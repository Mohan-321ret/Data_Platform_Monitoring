import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Pencil,
  Play,
  Plus,
  Power,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  ConfirmationDialog,
  DataTable,
  FilterDropdown,
  ReusableModal,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  FilterOption,
  QualityRule,
  RuleExecutionResult,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface QualityRulesTableProps {
  rules: QualityRule[];
  datasetNames: string[];
  onCreateRule: () => void;
  onEditRule: (rule: QualityRule) => void;
  onToggleRule: (rule: QualityRule) => Promise<void>;
  onDeleteRule: (rule: QualityRule) => Promise<void>;
  onRunRuleCheck: (rule: QualityRule) => Promise<RuleExecutionResult>;
}

const SEVERITY_VARIANT: Record<QualityRule['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

export function QualityRulesTable({
  rules,
  onCreateRule,
  onEditRule,
  onToggleRule,
  onDeleteRule,
  onRunRuleCheck,
}: QualityRulesTableProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deletingRule, setDeletingRule] = useState<QualityRule | null>(null);
  const [runningRuleId, setRunningRuleId] = useState<string | null>(null);
  const [executionResult, setExecutionResult] = useState<RuleExecutionResult | null>(null);

  const typeOptions: FilterOption[] = [
    { value: 'all', label: 'All Types', count: rules.length },
    { value: 'Not Null', label: 'Not Null', count: rules.filter((r) => r.ruleType === 'Not Null').length },
    { value: 'Unique', label: 'Unique', count: rules.filter((r) => r.ruleType === 'Unique').length },
    { value: 'Regex / Format', label: 'Regex / Format', count: rules.filter((r) => r.ruleType === 'Regex / Format').length },
    { value: 'Range', label: 'Range', count: rules.filter((r) => r.ruleType === 'Range').length },
    { value: 'Accepted Values', label: 'Accepted Values', count: rules.filter((r) => r.ruleType === 'Accepted Values').length },
    { value: 'Referential Integrity', label: 'Referential Integrity', count: rules.filter((r) => r.ruleType === 'Referential Integrity').length },
    { value: 'Freshness', label: 'Freshness', count: rules.filter((r) => r.ruleType === 'Freshness').length },
    { value: 'Custom Expression', label: 'Custom Expression', count: rules.filter((r) => r.ruleType === 'Custom Expression').length },
  ];

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All Statuses', count: rules.length },
    { value: 'Passed', label: 'Passed', count: rules.filter((r) => r.lastStatus === 'Passed').length },
    { value: 'Failed', label: 'Failed', count: rules.filter((r) => r.lastStatus === 'Failed').length },
  ];

  const filteredRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rules.filter((r) => {
      if (typeFilter !== 'all' && r.ruleType !== typeFilter) return false;
      if (statusFilter !== 'all' && r.lastStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.datasetName.toLowerCase().includes(q) ||
        r.columnName.toLowerCase().includes(q) ||
        r.expression.toLowerCase().includes(q)
      );
    });
  }, [rules, search, typeFilter, statusFilter]);

  const handleRunCheck = async (rule: QualityRule) => {
    setRunningRuleId(rule.id);
    try {
      const result = await onRunRuleCheck(rule);
      setExecutionResult(result);
    } finally {
      setRunningRuleId(null);
    }
  };

  const columns: TableColumn<QualityRule>[] = [
    {
      key: 'name',
      header: 'Rule Name',
      sortable: true,
      sortAccessor: (r) => r.name,
      render: (r) => (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[var(--text-muted)]">{r.id}</span>
            <span className="text-xs font-semibold text-[var(--text-primary)]">{r.name}</span>
          </div>
          <div className="mt-0.5 max-w-xs truncate font-mono text-[11px] text-[var(--text-muted)]">
            {r.expression}
          </div>
        </div>
      ),
    },
    {
      key: 'datasetName',
      header: 'Dataset & Column',
      sortable: true,
      sortAccessor: (r) => r.datasetName,
      render: (r) => (
        <div className="font-mono text-xs">
          <div className="text-[var(--text-primary)]">{r.datasetName}</div>
          <div className="text-[11px] text-[var(--text-muted)]">.{r.columnName}</div>
        </div>
      ),
    },
    {
      key: 'ruleType',
      header: 'Rule Type',
      sortable: true,
      sortAccessor: (r) => r.ruleType,
      render: (r) => (
        <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-xs text-[var(--text-secondary)] whitespace-nowrap">
          {r.ruleType}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      sortAccessor: (r) => r.severity,
      render: (r) => (
        <StatusBadge status={SEVERITY_VARIANT[r.severity]} label={r.severity} />
      ),
    },
    {
      key: 'passRate',
      header: 'Pass Rate',
      align: 'right',
      sortable: true,
      sortAccessor: (r) => r.passRate,
      render: (r) => (
        <div className="font-mono text-xs tabular-nums">
          <div className="font-semibold text-[var(--text-primary)]">{r.passRate.toFixed(2)}%</div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {r.failedCount.toLocaleString()} failed
          </div>
        </div>
      ),
    },
    {
      key: 'lastStatus',
      header: 'Last Check',
      render: (r) => (
        <div className="space-y-0.5">
          <StatusBadge
            status={!r.enabled ? 'neutral' : r.lastStatus === 'Passed' ? 'healthy' : 'critical'}
            label={!r.enabled ? 'Disabled' : r.lastStatus}
          />
          <div className="font-mono text-[11px] text-[var(--text-muted)]">{r.lastRunAt}</div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="outline"
            size="sm"
            disabled={!r.enabled || runningRuleId === r.id}
            onClick={() => void handleRunCheck(r)}
            title="Run simulated rule check"
          >
            <Play className="h-3 w-3" aria-hidden="true" />
            <span>{runningRuleId === r.id ? 'Running' : 'Run'}</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={r.enabled ? `Disable ${r.name}` : `Enable ${r.name}`}
            title={r.enabled ? 'Disable rule' : 'Enable rule'}
            onClick={() => void onToggleRule(r)}
          >
            <Power
              className={
                r.enabled
                  ? 'h-3.5 w-3.5 text-[var(--status-success)]'
                  : 'h-3.5 w-3.5 text-[var(--text-muted)]'
              }
              aria-hidden="true"
            />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit ${r.name}`}
            title="Edit rule"
            onClick={() => onEditRule(r)}
          >
            <Pencil className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${r.name}`}
            title="Delete rule"
            onClick={() => setDeletingRule(r)}
          >
            <Trash2 className="h-3.5 w-3.5 text-[var(--status-error)]" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="dq-rules-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dq-rules-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Quality Rules Management
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Create, edit, enable/disable, and run simulated validation checks across 8 rule categories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search rule, dataset, expression..."
            className="w-60"
          />
          <FilterDropdown
            label="Type"
            options={typeOptions}
            selectedValue={typeFilter}
            onSelect={setTypeFilter}
          />
          <FilterDropdown
            label="Result"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={setStatusFilter}
          />
          <Button size="sm" onClick={onCreateRule}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Create Rule</span>
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredRules}
        rowKey={(r) => r.id}
        emptyTitle="No matching quality rules"
        emptyDescription="Adjust filters or create a new quality rule."
      />

      <ConfirmationDialog
        open={Boolean(deletingRule)}
        onOpenChange={(open) => {
          if (!open) setDeletingRule(null);
        }}
        title={`Delete rule "${deletingRule?.name ?? ''}"?`}
        description="This permanently removes the rule from the current session."
        confirmLabel="Delete Rule"
        variant="destructive"
        onConfirm={() => {
          if (deletingRule) {
            void onDeleteRule(deletingRule);
          }
        }}
      />

      <ReusableModal
        open={Boolean(executionResult)}
        onOpenChange={(open) => {
          if (!open) setExecutionResult(null);
        }}
        title="Simulated Rule Check Execution Result"
        description={
          executionResult
            ? `${executionResult.ruleName} on ${executionResult.datasetName} (frontend simulation)`
            : undefined
        }
        maxWidthClass="max-w-lg"
        footer={
          <Button size="sm" onClick={() => setExecutionResult(null)}>
            Close
          </Button>
        }
      >
        {executionResult && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3">
              <div className="flex items-center gap-2">
                {executionResult.status === 'Passed' ? (
                  <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" aria-hidden="true" />
                ) : (
                  <XCircle className="h-5 w-5 text-[var(--status-error)]" aria-hidden="true" />
                )}
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    Check {executionResult.status}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-muted)]">
                    Executed at {executionResult.executedAt} • {executionResult.durationMs}ms
                  </div>
                </div>
              </div>
              <StatusBadge
                status={executionResult.status === 'Passed' ? 'healthy' : 'critical'}
                label={`${executionResult.passRate.toFixed(2)}% Pass`}
              />
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded border border-[var(--border-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">Evaluated</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                  {executionResult.recordsEvaluated.toLocaleString()}
                </div>
              </div>
              <div className="rounded border border-[var(--border-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">Passed</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-[var(--status-success)]">
                  {executionResult.passedCount.toLocaleString()}
                </div>
              </div>
              <div className="rounded border border-[var(--border-subtle)] p-2.5">
                <div className="text-[var(--text-muted)]">Failed</div>
                <div className="mt-0.5 font-mono font-semibold tabular-nums text-[var(--status-error)]">
                  {executionResult.failedCount.toLocaleString()}
                </div>
              </div>
            </div>

            {executionResult.sampleFailedValues.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-secondary)]">
                  Sample Failed Evaluations
                </div>
                <div className="divide-y divide-[var(--border-subtle)] rounded border border-[var(--border-subtle)] font-mono text-[11px]">
                  {executionResult.sampleFailedValues.map((sample) => (
                    <div key={sample.rowRef} className="flex items-center justify-between gap-3 px-3 py-2">
                      <span className="text-[var(--text-muted)]">{sample.rowRef}</span>
                      <span className="text-[var(--status-error)]">{sample.actualValue}</span>
                      <span className="truncate text-[var(--text-secondary)]">{sample.expected}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
