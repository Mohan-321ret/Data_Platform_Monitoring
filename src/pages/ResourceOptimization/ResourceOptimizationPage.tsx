import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Eye,
  Gauge,
  HardDrive,
  Info,
  MessageSquare,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Workflow,
  XCircle,
} from 'lucide-react';
import {
  LoadingState,
  PageHeader,
  ReusableModal,
  SearchInput,
  StatCard,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import {
  resourceOptimizationService,
  type ResourceOptimizationSnapshot,
} from '@/src/services/resourceOptimizationService';
import type {
  OptimizationRecommendation,
  OptimizationResourceType,
  OptimizationSeverity,
  StatusVariant,
} from '@/src/types';

const RESOURCE_ICON: Record<OptimizationResourceType, typeof Cpu> = {
  Memory: Cpu,
  Pipeline: Workflow,
  Compute: Gauge,
  Database: Database,
  Storage: HardDrive,
};

const SEVERITY_VARIANT: Record<OptimizationSeverity, StatusVariant> = {
  High: 'critical',
  Medium: 'warning',
  Low: 'info',
};

const STATUS_VARIANT: Record<OptimizationRecommendation['status'], StatusVariant> = {
  'Pending Approval': 'warning',
  Approved: 'info',
  Executed: 'healthy',
  Rejected: 'critical',
};

export function ResourceOptimizationPage() {
  useDocumentTitle('Resource Optimization');

  const [snapshot, setSnapshot] = useState<ResourceOptimizationSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [resourceFilter, setResourceFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [detailTarget, setDetailTarget] = useState<OptimizationRecommendation | null>(null);
  const [rejectTarget, setRejectTarget] = useState<OptimizationRecommendation | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    try {
      const data = await resourceOptimizationService.getSnapshot();
      setSnapshot(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const filteredRecommendations = useMemo(() => {
    if (!snapshot) return [];
    const q = searchQuery.trim().toLowerCase();
    return snapshot.recommendations.filter((rec) => {
      if (resourceFilter !== 'all' && rec.resourceType !== resourceFilter) return false;
      if (severityFilter !== 'all' && rec.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (q) {
        const hay =
          `${rec.id} ${rec.targetName} ${rec.issue} ${rec.recommendation} ${rec.resourceType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [snapshot, searchQuery, resourceFilter, severityFilter, statusFilter]);

  const handleApprove = async (rec: OptimizationRecommendation) => {
    setBusyId(rec.id);
    try {
      const updated = await resourceOptimizationService.approveRecommendation(
        rec.id,
        'Approved optimization tuning parameters.'
      );
      setSnapshot(updated);
      setNotice(`Approved ${rec.id} (${rec.targetName}). Simulated execution is now unlocked.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    setBusyId(rejectTarget.id);
    try {
      const updated = await resourceOptimizationService.rejectRecommendation(
        rejectTarget.id,
        rejectReason
      );
      setSnapshot(updated);
      setNotice(`Rejected ${rejectTarget.id} (${rejectTarget.targetName}).`);
      setRejectTarget(null);
      setRejectReason('');
    } finally {
      setBusyId(null);
    }
  };

  const handleExecute = async (rec: OptimizationRecommendation) => {
    if (rec.requiresApproval && rec.status !== 'Approved') {
      setNotice('Human approval is required before simulated execution can run.');
      return;
    }
    setBusyId(rec.id);
    try {
      const updated = await resourceOptimizationService.executeSimulatedOptimization(rec.id);
      setSnapshot(updated);
      setNotice(
        `Simulated optimization executed for ${rec.targetName}. Updated metrics synced to Resource Intelligence.`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAddComment = async (recId: string) => {
    const text = commentDrafts[recId] ?? '';
    if (!text.trim()) return;
    const updated = await resourceOptimizationService.addComment(recId, text);
    setSnapshot(updated);
    setCommentDrafts((prev) => ({ ...prev, [recId]: '' }));
    if (detailTarget?.id === recId) {
      setDetailTarget(updated.recommendations.find((r) => r.id === recId) ?? null);
    }
  };

  if (loading || !snapshot) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Resource Optimization"
          description="Review simulated FinOps and engineering tuning proposals, approve changes, and validate before/after telemetry improvements."
          icon={Sparkles}
        />
        <LoadingState variant="page" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Resource Optimization"
        description="Identify compute, memory, pipeline batching, database pool, and storage efficiency recommendations with governance-gated simulation."
        icon={Sparkles}
        actions={
          <Link to="/resource-intelligence">
            <Button variant="outline" size="sm">
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Resource Intelligence</span>
            </Button>
          </Link>
        }
      />

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Estimated Mock Savings Notice: All efficiency percentages and cost figures are simulated estimates. Approval-required items stay locked until approved; executing an optimization updates Resource Intelligence telemetry.
        </span>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-medium text-emerald-200 underline hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Overview KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Optimization Opportunities"
          value={snapshot.kpis.opportunities}
          subtitle="Active workspace proposals"
          icon={Sparkles}
        />
        <StatCard
          label="Estimated Resource Savings"
          value={`~${snapshot.kpis.estimatedSavingsPct}%`}
          subtitle="Estimated mock reduction"
          icon={TrendingDown}
        />
        <StatCard
          label="Potential Capacity Gain"
          value={`~${snapshot.kpis.capacityImprovementPct}%`}
          subtitle="Estimated headroom"
          icon={Gauge}
        />
        <StatCard
          label="Pending Approvals"
          value={snapshot.kpis.pendingApprovals}
          subtitle="Awaiting human review"
          icon={Clock}
        />
        <StatCard
          label="Completed Optimizations"
          value={snapshot.kpis.completedOptimizations}
          subtitle="Simulated executions"
          icon={CheckCircle2}
        />
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search target, issue, recommendation..."
            ariaLabel="Search optimization recommendations"
          />
          <select
            aria-label="Filter by resource type"
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
            className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Resource Types</option>
            <option value="Memory">Memory</option>
            <option value="Pipeline">Pipeline</option>
            <option value="Compute">Compute</option>
            <option value="Database">Database</option>
            <option value="Storage">Storage</option>
          </select>
          <select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Severities</option>
            <option value="High">High Severity</option>
            <option value="Medium">Medium Severity</option>
            <option value="Low">Low Severity</option>
          </select>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Statuses</option>
            <option value="Pending Approval">Pending Approval</option>
            <option value="Approved">Approved</option>
            <option value="Executed">Executed</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </Card>

      {/* Recommendations List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredRecommendations.map((rec) => {
          const Icon = RESOURCE_ICON[rec.resourceType];
          const canExecute =
            rec.status !== 'Executed' &&
            rec.status !== 'Rejected' &&
            (!rec.requiresApproval || rec.status === 'Approved');

          return (
            <Card key={rec.id} className="p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {rec.id}
                        </span>
                        <span className="text-[11px] text-[var(--text-secondary)]">
                          · {rec.resourceType}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {rec.targetName}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge
                      status={SEVERITY_VARIANT[rec.severity]}
                      label={rec.severity}
                    />
                    <StatusBadge status={STATUS_VARIANT[rec.status]} label={rec.status} />
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <p className="text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Issue:</strong> {rec.issue}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Recommendation:</strong>{' '}
                    {rec.recommendation}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3 text-xs sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Current Config
                    </p>
                    <p className="mt-0.5 text-[var(--text-secondary)]">{rec.currentConfig}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                      Recommended Config
                    </p>
                    <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                      {rec.recommendedConfig}
                    </p>
                  </div>
                </div>

                {/* Before / After Comparison Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                  <div>
                    <span className="text-[11px] text-[var(--text-muted)]">Est. Impact: </span>
                    <span className="font-semibold text-emerald-400">
                      {rec.expectedImprovementLabel}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {rec.estimatedSavingsLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded border border-[var(--border-subtle)] p-2">
                    <p className="font-semibold text-[var(--text-muted)]">Before</p>
                    {rec.beforeMetrics.map((m) => (
                      <div key={m.label} className="mt-1 flex justify-between gap-2">
                        <span className="text-[var(--text-secondary)]">{m.label}</span>
                        <span className="font-mono text-[var(--text-primary)]">{m.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="rounded border border-emerald-500/20 bg-emerald-500/5 p-2">
                    <p className="font-semibold text-emerald-400">Projected / After</p>
                    {rec.afterMetrics.map((m) => (
                      <div key={m.label} className="mt-1 flex justify-between gap-2">
                        <span className="text-[var(--text-secondary)]">{m.label}</span>
                        <span className="font-mono text-emerald-400">{m.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                {rec.requiresApproval && rec.status === 'Pending Approval' && (
                  <p className="flex items-center gap-1.5 text-[11px] text-amber-400">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Approval required before simulated execution can be triggered.
                    </span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {rec.status === 'Pending Approval' && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === rec.id}
                          onClick={() => void handleApprove(rec)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Approve</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === rec.id}
                          onClick={() => setRejectTarget(rec)}
                        >
                          <XCircle className="h-3.5 w-3.5 text-rose-400" />
                          <span>Reject</span>
                        </Button>
                      </>
                    )}

                    {rec.status !== 'Executed' && rec.status !== 'Rejected' && (
                      <Button
                        size="sm"
                        disabled={!canExecute || busyId === rec.id}
                        onClick={() => void handleExecute(rec)}
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {busyId === rec.id ? 'Simulating...' : 'Simulate Execution'}
                        </span>
                      </Button>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDetailTarget(rec)}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Details ({rec.comments.length})</span>
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Optimization Execution History */}
      <section aria-labelledby="opt-history-heading" className="space-y-3">
        <h2
          id="opt-history-heading"
          className="text-sm font-semibold text-[var(--text-primary)]"
        >
          Optimization Execution History ({snapshot.history.length})
        </h2>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">ID</th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Target Asset
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Before → After Outcome
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Approved By
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Executed At
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {snapshot.history.map((h) => (
                  <tr key={h.id} className="hover:bg-[var(--bg-hover)]/50">
                    <td className="px-4 py-3 font-mono text-[var(--text-muted)]">{h.id}</td>
                    <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                      {h.targetName}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[var(--text-secondary)]">{h.beforeSummary}</span>
                      <ArrowRight
                        className="mx-1.5 inline h-3 w-3 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-emerald-400">{h.afterSummary}</span>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{h.approvedBy}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[var(--text-muted)]">
                      {h.executedAt}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status="healthy" label={h.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Details & Comments Modal */}
      <ReusableModal
        open={Boolean(detailTarget)}
        onOpenChange={(o) => !o && setDetailTarget(null)}
        title={detailTarget ? `${detailTarget.id} — ${detailTarget.targetName}` : 'Details'}
        description={detailTarget?.issue}
        maxWidthClass="max-w-xl"
      >
        {detailTarget && (
          <div className="space-y-4 text-xs">
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3 space-y-1">
              <p className="font-semibold text-[var(--text-primary)]">Recommended Change</p>
              <p className="text-[var(--text-secondary)]">{detailTarget.recommendation}</p>
              <p className="pt-1 font-mono text-emerald-400">
                {detailTarget.expectedImprovementLabel} · {detailTarget.estimatedSavingsLabel}
              </p>
            </div>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                <MessageSquare className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Review Comments ({detailTarget.comments.length})</span>
              </p>
              <div className="max-h-40 space-y-2 overflow-y-auto">
                {detailTarget.comments.length === 0 ? (
                  <p className="text-[var(--text-muted)]">No operator comments recorded yet.</p>
                ) : (
                  detailTarget.comments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"
                    >
                      <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                        <span className="font-medium text-[var(--text-primary)]">{c.author}</span>
                        <span className="font-mono">{c.timestamp}</span>
                      </div>
                      <p className="mt-1 text-[var(--text-secondary)]">{c.text}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="flex gap-2 pt-1">
                <Input
                  value={commentDrafts[detailTarget.id] ?? ''}
                  onChange={(e) =>
                    setCommentDrafts((p) => ({ ...p, [detailTarget.id]: e.target.value }))
                  }
                  placeholder="Add review note or capacity context..."
                />
                <Button size="sm" onClick={() => void handleAddComment(detailTarget.id)}>
                  Post
                </Button>
              </div>
            </div>
          </div>
        )}
      </ReusableModal>

      {/* Reject Reason Modal */}
      <ReusableModal
        open={Boolean(rejectTarget)}
        onOpenChange={(o) => !o && setRejectTarget(null)}
        title="Reject Optimization Proposal"
        description={
          rejectTarget
            ? `Provide a brief justification for deferring ${rejectTarget.targetName}.`
            : ''
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => void handleConfirmReject()}>
              Confirm Reject
            </Button>
          </>
        }
      >
        <Input
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="e.g. Hold until quarter-end batch freeze completes"
        />
      </ReusableModal>
    </div>
  );
}
