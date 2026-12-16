import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { DEMO_STEPS, demoScenarioService } from '@/src/services/demoScenarioService';
import type { DemoScenarioState } from '@/src/types';
import { cn } from '@/src/utils/cn';

export function DemoScenarioController() {
  const navigate = useNavigate();
  const [state, setState] = useState<DemoScenarioState>(() =>
    demoScenarioService.getState()
  );
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    return demoScenarioService.subscribe(() => {
      setState(demoScenarioService.getState());
    });
  }, []);

  if (!state.isActive) {
    return null;
  }

  const activeDef =
    DEMO_STEPS.find((s) => s.step === state.currentStep) ?? DEMO_STEPS[0];
  const isWaitingStep9Approval =
    state.currentStep === 9 && state.humanDecision === 'pending';
  const isCompleted = state.currentStep >= 12;

  return (
    <section
      aria-label="Simulated End-to-End Demo Scenario Controller"
      className="mb-6 overflow-hidden rounded-lg border border-amber-500/40 bg-[var(--bg-surface)] shadow-md"
    >
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-amber-500/10 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            DEMO / SIMULATION ACTIVE
          </span>
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Step {state.currentStep} of 12 — {activeDef.title}
          </span>
          <StatusBadge
            status={
              isWaitingStep9Approval
                ? 'warning'
                : isCompleted
                ? 'healthy'
                : 'info'
            }
            label={
              isWaitingStep9Approval
                ? 'Awaiting Human Approval'
                : isCompleted
                ? 'Simulation Complete'
                : activeDef.module
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!isCompleted && !isWaitingStep9Approval && (
            <>
              {state.isRunning ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => demoScenarioService.pauseDemo()}
                >
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause</span>
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => demoScenarioService.resumeAutoPlay()}
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Auto-Run</span>
                </Button>
              )}

              <Button
                size="sm"
                className="h-7 text-xs"
                onClick={() => void demoScenarioService.nextStep()}
              >
                <span>Next Step</span>
                <ChevronRight className="h-3 w-3" aria-hidden="true" />
              </Button>
            </>
          )}

          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() => navigate(activeDef.targetPath)}
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            <span>Inspect {activeDef.module}</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() => demoScenarioService.resetDemo()}
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset Demo</span>
          </Button>

          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            aria-label={collapsed ? 'Expand demo details' : 'Collapse demo details'}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>

      {!collapsed && (
        <div className="space-y-4 p-4">
          {/* 12-Step Progress Track */}
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 lg:grid-cols-12">
            {DEMO_STEPS.map((step) => {
              const done =
                state.completedSteps.includes(step.step) &&
                step.step < state.currentStep;
              const current = state.currentStep === step.step;
              return (
                <button
                  key={step.step}
                  type="button"
                  onClick={() => navigate(step.targetPath)}
                  title={`Step ${step.step}: ${step.title} (${step.module})`}
                  className={cn(
                    'flex flex-col items-start rounded border p-2 text-left transition-colors cursor-pointer',
                    current
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/50'
                      : done
                      ? 'border-emerald-500/30 bg-emerald-500/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 opacity-65'
                  )}
                >
                  <span className="font-mono text-[10px] font-semibold text-[var(--text-muted)]">
                    #{step.step}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-[10px] font-medium text-[var(--text-primary)]">
                    {step.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Active Step Explanation & Mandatory Approval Gate */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-3.5 lg:col-span-7 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {activeDef.step}. {activeDef.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {activeDef.summary}
                  </p>
                </div>
              </div>

              <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                {activeDef.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {state.currentStep === 9 && (
                <div className="mt-3 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 space-y-2.5">
                  <div className="flex items-start gap-2">
                    <ShieldAlert
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                      aria-hidden="true"
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-amber-300">
                        Mandatory Human Approval Gate (Step 9)
                      </p>
                      <p className="mt-0.5 text-[var(--text-secondary)]">
                        {state.humanDecision === 'pending'
                          ? 'Simulated execution is blocked until a human operator approves or rejects APR-401 (Reduce batch size 10,000 -> 2,500).'
                          : state.humanDecision === 'rejected'
                          ? 'Execution was rejected by operator. Reset Demo or click Approve to unlock recovery.'
                          : 'Approved by operator! Proceed to Step 10.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => void demoScenarioService.approveStep9()}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Approve APR-401 &amp; Execute Step 10</span>
                    </Button>
                    {state.humanDecision === 'pending' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs text-rose-400"
                        onClick={() => void demoScenarioService.rejectStep9()}
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reject Action</span>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Live Simulation Feed */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-3.5 lg:col-span-5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Live Simulation Event Feed
              </p>
              <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1 text-[11px]">
                {state.eventFeed.map((ev, i) => (
                  <div
                    key={`${ev.step}-${i}`}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--accent-primary)]">
                        Step {ev.step} · {ev.module}
                      </span>
                      <span className="font-mono">{ev.timestamp}</span>
                    </div>
                    <p className="mt-0.5 text-[var(--text-primary)]">{ev.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
