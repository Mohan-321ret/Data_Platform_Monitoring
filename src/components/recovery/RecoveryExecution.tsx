import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Info,
  Loader2,
  Play,
  Terminal,
  XCircle,
} from 'lucide-react';
import { ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  HealingRecommendation,
  RecoveryExecutionStage,
  RecoveryHistoryEntry,
  StatusVariant,
} from '@/src/types';

interface RecoveryExecutionProps {
  recommendations: HealingRecommendation[];
  initialSelectedHealingId?: string | null;
  onExecuteSimulation: (
    healingId: string,
    mode: 'success' | 'verification_failed'
  ) => Promise<{ historyEntry: RecoveryHistoryEntry }>;
}

const STAGE_TEMPLATES = [
  'Recovery Request Validated',
  'Action Configuration Checked',
  'Recovery Action Started',
  'Recovery Action Completed',
  'Pipeline Retried',
  'Dataset Validated',
  'Recovery Verification Completed',
];

const STAGE_VARIANT: Record<RecoveryExecutionStage['status'], StatusVariant> = {
  Pending: 'neutral',
  Running: 'info',
  Completed: 'healthy',
  Failed: 'critical',
};

export function RecoveryExecution({
  recommendations,
  initialSelectedHealingId,
  onExecuteSimulation,
}: RecoveryExecutionProps) {
  const executableActions = useMemo(
    () =>
      recommendations.filter(
        (r) =>
          r.status === 'Approved' || (!r.requiresApproval && r.status === 'Suggested')
      ),
    [recommendations]
  );

  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedHealingId ?? executableActions[0]?.id ?? ''
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [simMode, setSimMode] = useState<'success' | 'verification_failed'>(
    'success'
  );
  const [isRunning, setIsRunning] = useState(false);
  const [stages, setStages] = useState<RecoveryExecutionStage[]>(() =>
    STAGE_TEMPLATES.map((name, idx) => ({
      stepNumber: idx + 1,
      name,
      status: 'Pending',
      timestamp: '—',
      logLine: `Stage ${idx + 1}: ${name}`,
    }))
  );
  const [logs, setLogs] = useState<string[]>([]);
  const [finalResult, setFinalResult] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialSelectedHealingId) {
      setSelectedId(initialSelectedHealingId);
    } else if (!selectedId && executableActions[0]) {
      setSelectedId(executableActions[0].id);
    }
  }, [initialSelectedHealingId, executableActions, selectedId]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const selectedAction = executableActions.find((a) => a.id === selectedId);

  const startSimulation = () => {
    if (!selectedAction) return;
    setConfirmOpen(false);
    setIsRunning(true);
    setFinalResult(null);
    setLogs([`[SIMULATION] Starting simulated recovery for ${selectedAction.incidentId}...`]);

    let step = 0;
    timerRef.current = window.setInterval(() => {
      step += 1;
      const nowStr = new Date().toISOString().slice(11, 19);

      setStages(
        STAGE_TEMPLATES.map((name, idx) => {
          const n = idx + 1;
          let status: RecoveryExecutionStage['status'] = 'Pending';
          if (n < step) status = 'Completed';
          else if (n === step) {
            status =
              n === 7 && simMode === 'verification_failed' ? 'Failed' : 'Running';
          } else if (step > 7) {
            status =
              n === 7 && simMode === 'verification_failed' ? 'Failed' : 'Completed';
          }
          return {
            stepNumber: n,
            name,
            status,
            timestamp: n <= step ? nowStr : '—',
            logLine: `[${nowStr}] ${name}`,
          };
        })
      );

      if (step <= STAGE_TEMPLATES.length) {
        setLogs((prev) => [
          ...prev,
          `[${nowStr}] Stage ${step}/${STAGE_TEMPLATES.length}: ${STAGE_TEMPLATES[step - 1]}`,
        ]);
      }

      if (step > STAGE_TEMPLATES.length) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        void onExecuteSimulation(selectedAction.id, simMode).then(
          ({ historyEntry }) => {
            setLogs((prev) => [...prev, ...historyEntry.logs]);
            setFinalResult(historyEntry.result);
            setIsRunning(false);
          }
        );
      }
    }, 420);
  };

  const completedStages = stages.filter((s) => s.status === 'Completed').length;
  const progressPct = Math.round((completedStages / STAGE_TEMPLATES.length) * 100);

  return (
    <section aria-labelledby="rec-execution-heading" className="space-y-4">
      <div>
        <h2
          id="rec-execution-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Recovery Execution Simulator
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Execute approved recovery actions in a controlled simulation sandbox. No real pipeline retries, database mutations, or cluster scaling occur.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Human governance guardrail: Only actions approved in the Approval Queue (or low-risk auto-eligible items) appear in the executable queue.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 md:grid-cols-12 text-xs">
        <label className="block space-y-1 md:col-span-6">
          <span className="font-medium text-[var(--text-secondary)]">
            Approved Recovery Action Ready for Simulation
          </span>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            disabled={executableActions.length === 0 || isRunning}
            className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)] disabled:opacity-50"
          >
            {executableActions.length === 0 ? (
              <option value="">No approved actions waiting — approve one first</option>
            ) : (
              executableActions.map((act) => (
                <option key={act.id} value={act.id}>
                  {act.id} ({act.incidentId}) — {act.actionName}
                </option>
              ))
            )}
          </select>
        </label>

        <label className="block space-y-1 md:col-span-3">
          <span className="font-medium text-[var(--text-secondary)]">
            Simulated Outcome Mode
          </span>
          <select
            value={simMode}
            onChange={(e) =>
              setSimMode(e.target.value as 'success' | 'verification_failed')
            }
            disabled={isRunning}
            className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
          >
            <option value="success">Recovery Successful</option>
            <option value="verification_failed">Simulate Verification Failed</option>
          </select>
        </label>

        <div className="flex items-end md:col-span-3">
          <Button
            className="w-full"
            disabled={!selectedAction || isRunning}
            onClick={() => setConfirmOpen(true)}
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isRunning ? 'Simulating...' : 'Execute Recovery'}</span>
          </Button>
        </div>
      </div>

      {/* 7-Stage Workflow & Logs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 text-xs">
        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text-primary)]">
              Simulated Execution Stages (7 Steps)
            </span>
            <span className="font-mono font-semibold tabular-nums text-[var(--accent-primary)]">
              {progressPct}%
            </span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {stages.map((st) => {
              const Icon =
                st.status === 'Completed'
                  ? CheckCircle2
                  : st.status === 'Running'
                  ? Loader2
                  : st.status === 'Failed'
                  ? XCircle
                  : Circle;
              return (
                <div
                  key={st.stepNumber}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        st.status === 'Completed'
                          ? 'text-[var(--status-success)]'
                          : st.status === 'Running'
                          ? 'animate-spin text-[var(--accent-primary)]'
                          : st.status === 'Failed'
                          ? 'text-[var(--status-error)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-medium text-[var(--text-primary)]">
                      {st.stepNumber}. {st.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {st.timestamp}
                    </span>
                    <StatusBadge
                      status={STAGE_VARIANT[st.status]}
                      label={st.status}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div>
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
              <span className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                <Terminal className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Simulated Execution Logs</span>
              </span>
              {finalResult && (
                <StatusBadge
                  status={finalResult === 'Recovery Successful' ? 'healthy' : 'critical'}
                  label={finalResult}
                />
              )}
            </div>

            <div className="mt-3 max-h-64 space-y-1 overflow-y-auto rounded bg-[var(--bg-canvas)] p-3 font-mono text-[11px] text-[var(--text-secondary)]">
              {logs.length === 0 ? (
                <span className="text-[var(--text-muted)]">
                  Select an approved action and click Execute Recovery to run the 7-stage simulation.
                </span>
              ) : (
                logs.map((line, i) => <div key={`${i}-${line}`}>{line}</div>)
              )}
            </div>
          </div>

          {selectedAction && (
            <div className="mt-3 border-t border-[var(--border-subtle)] pt-2 font-mono text-[11px] text-[var(--text-muted)]">
              Target: {selectedAction.incidentId} · Est. Duration:{' '}
              {selectedAction.estimatedRecoveryTime}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Dialog before starting simulation */}
      <ReusableModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm Simulated Recovery Execution"
        description="This runs a frontend simulation only. No actual pipeline retries, database changes, or cluster scaling will be executed."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={startSimulation}>Confirm &amp; Run Simulation</Button>
          </div>
        }
      >
        {selectedAction && (
          <div className="space-y-2.5 text-xs">
            <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Action Being Executed</div>
              <div className="mt-0.5 font-semibold text-[var(--text-primary)]">
                {selectedAction.actionName}
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Related Incident</div>
              <div className="mt-0.5 font-mono text-[var(--accent-primary)]">
                {selectedAction.incidentId}
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] p-2.5">
              <div className="text-[var(--text-muted)]">Expected Effect</div>
              <div className="mt-0.5 text-[var(--text-primary)]">
                {selectedAction.expectedBenefit}
              </div>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
