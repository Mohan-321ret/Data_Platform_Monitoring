import { useState } from 'react';
import { History, MessageSquarePlus } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type { IncidentActivityEntry, IncidentComment } from '@/src/types';

interface IncidentTimelineProps {
  timeline: IncidentActivityEntry[];
  comments: IncidentComment[];
  onAddComment: (text: string, kind: 'Comment' | 'Note') => Promise<void>;
}

export function IncidentTimeline({
  timeline,
  comments,
  onAddComment,
}: IncidentTimelineProps) {
  const [text, setText] = useState('');
  const [kind, setKind] = useState<'Comment' | 'Note'>('Comment');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      await onAddComment(text, kind);
      setText('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
      {/* Activity History */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <History className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Incident Activity Timeline ({timeline.length})</span>
        </h4>

        <div className="mt-3 divide-y divide-[var(--border-subtle)]">
          {timeline.map((entry) => (
            <div key={entry.id} className="py-2.5 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="font-semibold text-[var(--accent-primary)]">
                  {entry.action}
                </span>
                <span className="text-[var(--text-muted)]">{entry.timestamp}</span>
              </div>
              <p className="mt-0.5 text-[var(--text-primary)]">{entry.detail}</p>
              <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Actor: {entry.actor}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Comments & Engineering Notes */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <MessageSquarePlus className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Comments &amp; Triage Notes ({comments.length})</span>
        </h4>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-3 space-y-2">
          <div className="flex gap-2">
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as 'Comment' | 'Note')}
              aria-label="Entry kind"
              className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 text-xs text-[var(--text-primary)]"
            >
              <option value="Comment">Comment</option>
              <option value="Note">Note</option>
            </select>
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add engineer comment or internal note..."
              className="flex-1"
            />
            <Button type="submit" size="sm" disabled={submitting}>
              Post
            </Button>
          </div>
        </form>

        <div className="mt-3 divide-y divide-[var(--border-subtle)]">
          {comments.length === 0 ? (
            <p className="text-[var(--text-muted)]">No engineer notes posted yet.</p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="py-2.5 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {c.author} · {c.kind}
                  </span>
                  <span className="font-mono">{c.timestamp}</span>
                </div>
                <p className="mt-1 text-[var(--text-secondary)]">{c.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
