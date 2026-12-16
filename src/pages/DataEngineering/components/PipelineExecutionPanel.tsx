import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Play,
  Terminal,
  XCircle,
} from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import type {
  DataPipeline,
  ExecutionStageItem,
  PipelineExecutionLogEntry,
  PipelineExecutionRecordDE,
  StageExecutionStatus,
  StatusVariant,
} from '@/src/types';

interface PipelineExecutionPanelProps {
  pipelines: DataPipeline[];
  activePipeline: DataPipeline | null;
  runRequestNonce: number;
  simulateFailureMode: boolean;
  onToggleFailureMode: (val: boolean) => void;
  onRequestRun: (pipeline: DataPipeline) => void;
  onExecutionCompleted: (execution: PipelineExecutionRecordDE) => void;
}

const STAGE_NAMES = [
  'Source Connection',
  'Data Ingestion',
  'Bronze Storage',
  'Data Cleaning',
  'Silver Processing',
  'Data Validation',
  'Gold Aggregation',
  'Final Storage',
];

const STAGE_VARIANT: Record<StageExecutionStatus, StatusVariant> = {
  Pending: 'neutral',
  Running: 'info',
  Completed: 'healthy',
  Failed: 'critical',
};

function nowTimeOnly(): string {
  return new Date().toTimeString().slice(0, 8);
}

export function PipelineExecutionPanel({
  pipelines,
  activePipeline,
  runRequestNonce,
  simulateFailureMode,
  onToggleFailureMode,
  onRequestRun,
  onExecutionCompleted,
}: PipelineExecutionPanelProps) {
  const [selectedPipelineId, setSelectedPipelineId] = useState<string>(
    activePipeline?.id ?? pipelines[0]?.id ?? ''
  );
  const [isRunning, setIsRunning] = useState(false);
  const [stages, setStages] = useState<ExecutionStageItem[]>(() =>
    STAGE_NAMES.map((name, i) => ({
      id: `sim-st-${i}`,
      name,
      status: 'Pending',
      startTime: '—',
      duration: '—',
      recordsProcessed: 0,
    }))
  );
  const [logs, setLogs] = useState<PipelineExecutionLogEntry[]>([]);
  const [summary, setSummary] = useState<PipelineExecutionRecordDE | null>(null);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (activePipeline) {
      setSelectedPipelineId(activePipeline.id);
    }
  }, [activePipeline]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  // Trigger simulated execution whenever runRequestNonce increments
  useEffect(() => {
    if (runRequestNonce === 0) return;

    const target =
      activePipeline ??
      pipelines.find((p) => p.id === selectedPipelineId) ??
      pipelines[0];
    if (!target) return;

    if (timerRef.current) window.clearInterval(timerRef.current);

    const execId = `EXE-${String(Math.floor(5000 + Math.random() * 4900))}`;
    const startTimestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const totalRead = 42800;
    const failAtStageIdx = simulateFailureMode ? 5 : -1; // Data Validation fails if failure mode enabled

    const initialStages: ExecutionStageItem[] = STAGE_NAMES.map((name, idx) => ({
      id: `sim-st-${idx}`,
      name,
      status: idx === 0 ? 'Running' : 'Pending',
      startTime: idx === 0 ? nowTimeOnly() : '—',
      duration: idx === 0 ? '0.4s' : '—',
      recordsProcessed: 0,
    }));

    const initialLogs: PipelineExecutionLogEntry[] = [
      {
        timestamp: nowTimeOnly(),
        level: 'INFO',
        stage: 'Orchestrator',
        message: `[SIMULATION] Dispatched execution ${execId} for "${target.name}".`,
      },
      {
        timestamp: nowTimeOnly(),
        level: 'INFO',
        stage: STAGE_NAMES[0],
        message: `Opening simulated connection to ${target.sourceSystem}...`,
      },
    ];

    setIsRunning(true);
    setSummary(null);
    setStages(initialStages);
    setLogs(initialLogs);

    let currentIdx = 0;
    let workingStages = [...initialStages];
    let workingLogs = [...initialLogs];

    timerRef.current = window.setInterval(() => {
      const stageName = STAGE_NAMES[currentIdx];

      if (currentIdx === failAtStageIdx) {
        workingStages = workingStages.map((st, idx) =>
          idx === currentIdx
            ? {
                ...st,
                status: 'Failed',
                duration: '0.8s',
                recordsProcessed: 0,
              }
            : st
        );

        const failLog: PipelineExecutionLogEntry = {
          timestamp: nowTimeOnly(),
          level: 'ERROR',
          stage: stageName,
          message: `Simulated quality gate failure: 142 schema/null violations exceeded tolerance on ${target.targetDataset}.`,
        };
        workingLogs = [...workingLogs, failLog];
        setStages(workingStages);
        setLogs(workingLogs);
        setIsRunning(false);
        if (timerRef.current) window.clearInterval(timerRef.current);

        const failedRecord: PipelineExecutionRecordDE = {
          id: execId,
          pipelineId: target.id,
          pipelineName: target.name,
          startTime: startTimestamp,
          dateBucket: 'today',
          duration: '4.2s (Sim)',
          recordsProcessed: totalRead,
          recordsRead: totalRead,
          recordsWritten: 0,
          recordsRejected: 142,
          errorCount: 1,
          status: 'Failed',
          triggerType: 'Simulator',
          errorDetails: failLog.message,
          stages: workingStages,
          logs: workingLogs,
        };
        setSummary(failedRecord);
        onExecutionCompleted(failedRecord);
        return;
      }

      // Mark current stage completed
      const processedCount =
        currentIdx >= 3 ? totalRead - 180 : totalRead;
      workingStages = workingStages.map((st, idx) => {
        if (idx === currentIdx) {
          return {
            ...st,
            status: 'Completed',
            duration: `${(0.4 + idx * 0.15).toFixed(1)}s`,
            recordsProcessed: processedCount,
          };
        }
        if (idx === currentIdx + 1) {
          return {
            ...st,
            status: 'Running',
            startTime: nowTimeOnly(),
          };
        }
        return st;
      });

      const stepLog: PipelineExecutionLogEntry = {
        timestamp: nowTimeOnly(),
        level: currentIdx === 3 ? 'WARN' : 'INFO',
        stage: stageName,
        message:
          currentIdx === 3
            ? `Cleaned batch complete: quarantined 180 null/duplicate rows.`
            : `${stageName} finished (${processedCount.toLocaleString()} records).`,
      };
      workingLogs = [...workingLogs, stepLog];

      setStages(workingStages);
      setLogs(workingLogs);

      if (currentIdx === STAGE_NAMES.length - 1) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setIsRunning(false);

        const successRecord: PipelineExecutionRecordDE = {
          id: execId,
          pipelineId: target.id,
          pipelineName: target.name,
          startTime: startTimestamp,
          dateBucket: 'today',
          duration: '6.8s (Sim)',
          recordsProcessed: totalRead - 180,
          recordsRead: totalRead,
          recordsWritten: totalRead - 180,
          recordsRejected: 180,
          errorCount: 0,
          status: 'Success',
          triggerType: 'Simulator',
          stages: workingStages,
          logs: workingLogs,
        };
        setSummary(successRecord);
        onExecutionCompleted(successRecord);
      } else {
        currentIdx += 1;
      }
    }, 450);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runRequestNonce]);

  const currentPipeline =
    pipelines.find((p) => p.id === selectedPipelineId) ?? pipelines[0];

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Pipeline Execution Simulator</CardTitle>
            <CardDescription>
              Step through all 8 Medallion ETL stages with live simulated telemetry and logs
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Select pipeline to simulate"
              value={selectedPipelineId}
              onChange={(e) => setSelectedPipelineId(e.target.value)}
              disabled={isRunning}
              className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
            >
              {pipelines.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.targetLayer})
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-1.5 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFailureMode}
                onChange={(e) => onToggleFailureMode(e.target.checked)}
                disabled={isRunning}
                className="accent-[var(--accent-primary)]"
              />
              <span>Simulate Failure</span>
            </label>

            <Button
              disabled={isRunning || !currentPipeline}
              onClick={() => currentPipeline && onRequestRun(currentPipeline)}
            >
              {isRunning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Running Simulation...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Run Pipeline</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2 text-xs text-[var(--text-secondary)]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>
            This is a frontend simulation. No real database connections, Airflow DAGs, or ETL jobs are executed.
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* 8-Stage Progress Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((stage, idx) => (
            <div
              key={stage.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  Stage {String(idx + 1).padStart(2, '0')}
                </span>
                <StatusBadge status={STAGE_VARIANT[stage.status]} label={stage.status} />
              </div>
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                {stage.name}
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {stage.duration}
                </span>
                <span>
                  {stage.recordsProcessed > 0
                    ? `${stage.recordsProcessed.toLocaleString()} rows`
                    : stage.startTime}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Banner after completion */}
        {summary && (
          <div
            className={`rounded-lg border p-4 space-y-3 ${
              summary.status === 'Success'
                ? 'border-[var(--status-success)]/40 bg-[var(--status-success-soft)]'
                : 'border-[var(--status-error)]/40 bg-[var(--status-error-soft)]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                {summary.status === 'Success' ? (
                  <CheckCircle2 className="h-4.5 w-4.5 text-[var(--status-success)]" />
                ) : (
                  <XCircle className="h-4.5 w-4.5 text-[var(--status-error)]" />
                )}
                <span>
                  {summary.id} · {summary.pipelineName} — {summary.status}
                </span>
              </div>
              <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                Duration: {summary.duration}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-[var(--text-muted)]">Records Read</dt>
                <dd className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                  {summary.recordsRead.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Records Written</dt>
                <dd className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                  {summary.recordsWritten.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Records Rejected</dt>
                <dd className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                  {summary.recordsRejected.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Error Count</dt>
                <dd className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                  {summary.errorCount}
                </dd>
              </div>
            </dl>

            {summary.errorDetails && (
              <div className="flex items-start gap-2 text-xs text-[var(--status-error)]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{summary.errorDetails}</span>
              </div>
            )}
          </div>
        )}

        {/* Simulated Execution Logs */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Simulated Execution Logs</span>
          </div>
          <div className="max-h-52 overflow-y-auto rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-[11px] space-y-1">
            {logs.length === 0 ? (
              <div className="text-[var(--text-muted)]">
                Click &ldquo;Run Pipeline&rdquo; above to stream simulated stage logs.
              </div>
            ) : (
              logs.map((entry, idx) => (
                <div key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="shrink-0 text-[var(--text-muted)] tabular-nums">
                    [{entry.timestamp}]
                  </span>
                  <span
                    className={`shrink-0 font-semibold ${
                      entry.level === 'ERROR'
                        ? 'text-[var(--status-error)]'
                        : entry.level === 'WARN'
                        ? 'text-[var(--status-warning)]'
                        : 'text-[var(--accent-primary)]'
                    }`}
                  >
                    {entry.level}
                  </span>
                  <span className="shrink-0 text-[var(--text-secondary)]">
                    [{entry.stage}]
                  </span>
                  <span className="text-[var(--text-primary)]">{entry.message}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
