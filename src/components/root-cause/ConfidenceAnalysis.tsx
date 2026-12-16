import { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  HelpCircle,
  MessageSquarePlus,
  XCircle,
} from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type {
  InvestigationCase,
  RCAFindingStatus,
  StatusVariant,
} from '@/src/types';

interface ConfidenceAnalysisProps {
  investigation: InvestigationCase;
  onUpdateFindingStatus: (
    findingId: string,
    status: RCAFindingStatus
  ) => Promise<void>;
  onAddNote: (note: string) => Promise<void>;
  onMarkComplete: () => Promise<void>;
}

const STATUS_VARIANT: Record<RCAFindingStatus, StatusVariant> = {
  Confirmed: 'healthy',
  'Pending Review': 'warning',
  Rejected: 'neutral',
};

export function ConfidenceAnalysis({
  investigation,
  onUpdateFindingStatus,
  onAddNote,
  onMarkComplete,
}: ConfidenceAnalysisProps) {
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    setSavingNote(true);
    try {
      await onAddNote(noteInput);
      setNoteInput('');
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <section aria-labelledby="rca-explainability-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3
            id="rca-explainability-heading"
            className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]"
          >
            <HelpCircle className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Root Cause Confidence &amp; Explainability</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Probabilistic confidence estimates with supporting signals, contradicting evidence, and gaps — never presented as absolute certainty.
          </p>
        </div>

        {investigation.status !== 'Completed' && (
          <Button size="sm" onClick={() => void onMarkComplete()}>
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mark Investigation Complete</span>
          </Button>
        )}
      </div>

      {/* Explainability Breakdown per Finding */}
      <div className="space-y-3">
        {investigation.findings.map((finding) => (
          <div
            key={finding.id}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {finding.title}
                  </span>
                  <StatusBadge
                    status={STATUS_VARIANT[finding.status]}
                    label={finding.status}
                  />
                </div>
                <p className="text-[var(--text-secondary)]">{finding.explanation}</p>
              </div>

              <div className="w-40 shrink-0 space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-[var(--text-muted)]">Confidence</span>
                  <span className="font-semibold tabular-nums text-[var(--accent-primary)]">
                    {finding.confidencePct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                  <div
                    className="h-full bg-[var(--accent-primary)]"
                    style={{ width: `${finding.confidencePct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="font-semibold text-[var(--status-success)]">
                  Supporting Signals
                </div>
                <ul className="mt-1 space-y-1 text-[11px] text-[var(--text-secondary)]">
                  {finding.supportingSignals.map((sig) => (
                    <li key={sig}>• {sig}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="font-semibold text-[var(--status-warning)]">
                  Contradicting Signals
                </div>
                {finding.contradictingSignals.length === 0 ? (
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    None observed in telemetry window.
                  </p>
                ) : (
                  <ul className="mt-1 space-y-1 text-[11px] text-[var(--text-secondary)]">
                    {finding.contradictingSignals.map((sig) => (
                      <li key={sig}>• {sig}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <div className="font-semibold text-[var(--text-secondary)]">
                  Missing Evidence
                </div>
                <ul className="mt-1 space-y-1 text-[11px] text-[var(--text-muted)]">
                  {finding.missingEvidence.map((gap) => (
                    <li key={gap}>• {gap}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="font-semibold text-[var(--accent-primary)]">
                  Verification Steps
                </div>
                <ul className="mt-1 space-y-1 text-[11px] text-[var(--text-secondary)]">
                  {finding.verificationSteps.map((step) => (
                    <li key={step}>• {step}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
              {finding.status !== 'Confirmed' && (
                <Button
                  size="sm"
                  onClick={() => void onUpdateFindingStatus(finding.id, 'Confirmed')}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Confirm Root Cause</span>
                </Button>
              )}
              {finding.status !== 'Rejected' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void onUpdateFindingStatus(finding.id, 'Rejected')}
                >
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reject Finding</span>
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Investigation Notes */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs space-y-3">
        <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
          <FileText className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Engineer Investigation Notes ({investigation.notes.length})</span>
        </div>

        <form
          onSubmit={(e) => void handleSaveNote(e)}
          className="flex flex-wrap items-center gap-2"
        >
          <Input
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Add verification note or engineer observation..."
            className="flex-1 min-w-[220px]"
          />
          <Button type="submit" size="sm" disabled={savingNote}>
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Note</span>
          </Button>
        </form>

        {investigation.notes.length > 0 && (
          <ul className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px] text-[var(--text-secondary)]">
            {investigation.notes.map((n, idx) => (
              <li key={`${n}-${idx}`}>{n}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
