import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  CheckCircle2,
  Clock,
  Terminal,
  XCircle,
} from 'lucide-react';
import { FilterDropdown, StatusBadge } from '@/src/components/common';
import type {
  FilterOption,
  MonitoredPipeline,
  PipelineLogEntry,
  PipelineTaskExecution,
  StatusVariant,
  TaskExecutionStatus,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface TaskExecutionTimelineProps {
  pipelines: MonitoredPipeline[];
  logs: PipelineLogEntry[];
  selectedPipelineId: string;
  onSelectPipelineId: (id: string) => void;
}

const TASK_STATUS_VARIANT: Record<TaskExecutionStatus, StatusVariant> = {
  Success: 'healthy',
  Running: 'info',
  Slow: 'warning',
  Failed: 'critical',
  Pending: 'neutral',
};

export function TaskExecutionTimeline({
  pipelines,
  logs,
  selectedPipelineId,
  onSelectPipelineId,
}: TaskExecutionTimelineProps) {
  const activePipeline =
    pipelines.find((p) => p.id === selectedPipelineId) ?? pipelines[0];

  const [selectedTask, setSelectedTask] =
    useState<PipelineTaskExecution | null>(
      activePipeline?.tasks.find(
        (t) => t.status === 'Failed' || t.status === 'Slow'
      ) ?? activePipeline?.tasks[0] ?? null
    );

  useEffect(() => {
    if (activePipeline) {
      const interesting =
        activePipeline.tasks.find(
          (t) => t.status === 'Failed' || t.status === 'Slow'
        ) ?? activePipeline.tasks[0] ?? null;
      setSelectedTask(interesting);
    }
  }, [activePipeline]);

  if (!activePipeline) return null;

  const pipelineOptions: FilterOption[] = pipelines.map((p) => ({
    value: p.id,
    label: `${p.name} (${p.status})`,
  }));

  const taskLogs = selectedTask
    ? logs.filter(
        (l) =>
          l.pipelineId === activePipeline.id &&
          l.taskName === selectedTask.taskName
      )
    : [];

  return (
    <section aria-labelledby="po-task-timeline-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="po-task-timeline-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Pipeline Task-Level Observability
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Inspect sequential DAG task stages, highlight slow or failing operators, and click any task for task-specific logs.
          </p>
        </div>

        <FilterDropdown
          label="Pipeline"
          options={pipelineOptions}
          selectedValue={activePipeline.id}
          onSelect={onSelectPipelineId}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Sequential Workflow Timeline */}
        <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              DAG Execution Sequence — {activePipeline.latestExecutionId}
            </span>
            <span className="font-mono text-[var(--text-muted)]">
              {activePipeline.tasks.length} tasks
            </span>
          </div>

          <div className="space-y-1.5">
            {activePipeline.tasks.map((task, idx) => {
              const isSelected = selectedTask?.id === task.id;
              const isFlagged = task.status === 'Failed' || task.status === 'Slow';
              return (
                <div key={task.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedTask(task)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left transition-colors cursor-pointer',
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-active)]'
                        : isFlagged
                        ? 'border-[var(--status-error)]/40 bg-[var(--status-error-soft)]/30 hover:bg-[var(--bg-hover)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 hover:bg-[var(--bg-hover)]'
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {task.status === 'Success' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
                      ) : task.status === 'Failed' ? (
                        <XCircle className="h-4 w-4 shrink-0 text-[var(--status-error)]" aria-hidden="true" />
                      ) : task.status === 'Slow' ? (
                        <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
                      ) : (
                        <Clock className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-[var(--text-muted)]">
                            0{task.order}
                          </span>
                          <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                            {task.taskName}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-muted)]">
                          {task.startTime} → {task.endTime} ({task.durationSec}s)
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div className="hidden text-right font-mono text-[11px] tabular-nums text-[var(--text-secondary)] sm:block">
                        <div>
                          {task.cpuPct}% CPU • {task.memoryGb.toFixed(1)} GB
                        </div>
                        <div>
                          Read {task.recordsRead.toLocaleString()} / Rej{' '}
                          <span
                            className={
                              task.recordsRejected > 0
                                ? 'text-[var(--status-error)]'
                                : 'text-[var(--text-muted)]'
                            }
                          >
                            {task.recordsRejected.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <StatusBadge
                        status={TASK_STATUS_VARIANT[task.status]}
                        label={task.status}
                      />
                    </div>
                  </button>
                  {idx < activePipeline.tasks.length - 1 && (
                    <div className="flex justify-center py-0.5 text-[var(--text-muted)]" aria-hidden="true">
                      <ArrowDown className="h-3 w-3" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Task Inspector & Logs */}
        <div className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5">
          {selectedTask ? (
            <>
              <div className="flex items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <div className="font-mono text-[11px] text-[var(--text-muted)]">
                    Task #{selectedTask.order} • {activePipeline.name}
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {selectedTask.taskName}
                  </h3>
                </div>
                <StatusBadge
                  status={TASK_STATUS_VARIANT[selectedTask.status]}
                  label={selectedTask.status}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded border border-[var(--border-subtle)] p-2.5">
                  <div className="text-[var(--text-muted)]">Start / End Time</div>
                  <div className="mt-0.5 font-mono font-semibold text-[var(--text-primary)]">
                    {selectedTask.startTime} – {selectedTask.endTime}
                  </div>
                </div>
                <div className="rounded border border-[var(--border-subtle)] p-2.5">
                  <div className="text-[var(--text-muted)]">Duration</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                    {selectedTask.durationSec}s
                  </div>
                </div>
                <div className="rounded border border-[var(--border-subtle)] p-2.5">
                  <div className="text-[var(--text-muted)]">Records Read / Written</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                    {selectedTask.recordsRead.toLocaleString()} /{' '}
                    {selectedTask.recordsWritten.toLocaleString()}
                  </div>
                </div>
                <div className="rounded border border-[var(--border-subtle)] p-2.5">
                  <div className="text-[var(--text-muted)]">Rejected &amp; Resources</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                    {selectedTask.recordsRejected.toLocaleString()} rej • {selectedTask.cpuPct}% /{' '}
                    {selectedTask.memoryGb} GB
                  </div>
                </div>
              </div>

              {selectedTask.errorDetails && (
                <div className="rounded-lg border border-[var(--status-error)]/40 bg-[var(--status-error-soft)] p-3 text-xs">
                  <div className="font-semibold text-[var(--status-error)]">
                    Error / Bottleneck Diagnostic
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[var(--text-primary)]">
                    {selectedTask.errorDetails}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                  <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>Task Execution Logs ({taskLogs.length})</span>
                </div>
                {taskLogs.length === 0 ? (
                  <div className="rounded border border-[var(--border-subtle)] p-3 font-mono text-[11px] text-[var(--text-muted)]">
                    [{selectedTask.startTime}] INFO — Executed {selectedTask.taskName} on{' '}
                    {activePipeline.latestExecutionId} ({selectedTask.status}).
                  </div>
                ) : (
                  <div className="space-y-2">
                    {taskLogs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2.5 font-mono text-[11px]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[var(--text-muted)]">{log.timestamp}</span>
                          <span
                            className={
                              log.level === 'ERROR'
                                ? 'font-semibold text-[var(--status-error)]'
                                : log.level === 'WARNING'
                                ? 'font-semibold text-[var(--status-warning)]'
                                : 'text-[var(--accent-primary)]'
                            }
                          >
                            {log.level}
                          </span>
                        </div>
                        <div className="mt-1 text-[var(--text-primary)]">{log.message}</div>
                        <div className="mt-1 text-[var(--text-muted)]">{log.details}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-xs text-[var(--text-muted)]">
              Select a task stage to view metrics and logs.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
