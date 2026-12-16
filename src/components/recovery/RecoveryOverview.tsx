import {
  Activity,
  CheckCircle2,
  Clock,
  Hourglass,
  Percent,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatCard, StatusBadge } from '@/src/components/common';
import type {
  ApprovalRequestItem,
  RecoveryHistoryEntry,
  RecoveryOverviewKPIs,
  RecoveryTrendPoint,
} from '@/src/types';

interface RecoveryOverviewProps {
  kpis: RecoveryOverviewKPIs;
  trend7d: RecoveryTrendPoint[];
  approvals: ApprovalRequestItem[];
  history: RecoveryHistoryEntry[];
  onJumpToApprovals: () => void;
}

export function RecoveryOverview({
  kpis,
  trend7d,
  approvals,
  history,
  onJumpToApprovals,
}: RecoveryOverviewProps) {
  const pendingApprovals = approvals.filter((a) => a.status === 'Pending');

  return (
    <section aria-labelledby="rec-overview-heading" className="space-y-5">
      <div>
        <h2
          id="rec-overview-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Recovery &amp; Controlled Self-Healing Overview
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Controlled remediation activity, human approval throughput, and simulated post-recovery verification success rate.
        </p>
      </div>

      {/* 6 Required KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Recovery Actions"
          value={kpis.totalRecoveryActions}
          subtitle="Executed & planned"
          icon={Activity}
        />
        <StatCard
          label="Successful Recoveries"
          value={kpis.successfulRecoveries}
          subtitle="Verified clean"
          icon={CheckCircle2}
        />
        <StatCard
          label="Pending Approval"
          value={String(kpis.pendingApproval).padStart(2, '0')}
          subtitle="Awaiting human review"
          icon={Hourglass}
        />
        <StatCard
          label="Failed Recoveries"
          value={String(kpis.failedRecoveries).padStart(2, '0')}
          subtitle="Escalated to manual"
          icon={XCircle}
        />
        <StatCard
          label="Recovery Success Rate"
          value={`${kpis.successRatePct.toFixed(2)}%`}
          subtitle="Last 30 days"
          icon={Percent}
          trend={{ direction: 'up', value: '+3.1%', label: 'vs prior month' }}
        />
        <StatCard
          label="Average Recovery Time"
          value={`${kpis.avgRecoveryMinutes.toFixed(1)} min`}
          subtitle="Approval to verify"
          icon={Clock}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Trend Chart */}
        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Recovery Activity Trend (Last 7 Days)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Daily successful simulated recoveries, pending approvals, and failed attempts
              </p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend7d} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="recSuccessFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--status-success)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--status-success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-subtle)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" actions" />} />
                <Area
                  type="monotone"
                  dataKey="successful"
                  name="Successful"
                  stroke="var(--status-success)"
                  strokeWidth={2}
                  fill="url(#recSuccessFill)"
                />
                <Area
                  type="monotone"
                  dataKey="pending"
                  name="Pending Approval"
                  stroke="var(--status-warning)"
                  strokeWidth={1.75}
                  fill="transparent"
                />
                <Area
                  type="monotone"
                  dataKey="failed"
                  name="Failed"
                  stroke="var(--status-error)"
                  strokeWidth={1.75}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending Approvals & Recent Activity Feed */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Pending Human Approvals ({pendingApprovals.length})
              </h3>
              <button
                type="button"
                onClick={onJumpToApprovals}
                className="font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                Review All
              </button>
            </div>

            {pendingApprovals.length === 0 ? (
              <p className="text-[var(--text-muted)]">No approvals waiting.</p>
            ) : (
              <div className="space-y-2">
                {pendingApprovals.slice(0, 3).map((apr) => (
                  <div
                    key={apr.id}
                    className="flex items-center justify-between gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 p-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-[var(--text-primary)]">
                        {apr.recoveryAction}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {apr.id} · {apr.incidentId} · Risk: {apr.riskLevel}
                      </div>
                    </div>
                    <StatusBadge status="warning" label="Pending" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 space-y-2">
            <div className="font-semibold text-[var(--text-secondary)]">
              Recent Simulated Executions
            </div>
            {history.slice(0, 2).map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between gap-2 text-[11px]"
              >
                <span className="truncate text-[var(--text-primary)]">
                  <span className="font-mono text-[var(--accent-primary)]">{h.id}</span> ·{' '}
                  {h.action}
                </span>
                <StatusBadge
                  status={h.result === 'Recovery Successful' ? 'healthy' : 'critical'}
                  label={h.verificationStatus}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
