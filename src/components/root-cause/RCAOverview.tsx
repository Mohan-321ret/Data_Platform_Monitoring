import {
  Activity,
  CheckCircle2,
  Clock,
  FolderSearch,
  Hourglass,
  Target,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatCard } from '@/src/components/common';
import type {
  RCACategoryBreakdownItem,
  RCAInvestigationKPIs,
  RCATrendPoint,
} from '@/src/types';

interface RCAOverviewProps {
  kpis: RCAInvestigationKPIs;
  trend7d: RCATrendPoint[];
  categorySummary: RCACategoryBreakdownItem[];
}

export function RCAOverview({
  kpis,
  trend7d,
  categorySummary,
}: RCAOverviewProps) {
  return (
    <section aria-labelledby="rca-part-a-overview" className="space-y-5">
      <div>
        <h2
          id="rca-part-a-overview"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Root Cause Analysis Overview
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Investigation throughput, diagnostic confidence distribution, and primary failure categories across pipelines and infrastructure.
        </p>
      </div>

      {/* 6 Required KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Investigations"
          value={kpis.totalInvestigations}
          subtitle="All tracked cases"
          icon={FolderSearch}
        />
        <StatCard
          label="Active Investigations"
          value={String(kpis.activeInvestigations).padStart(2, '0')}
          subtitle="Currently open"
          icon={Activity}
        />
        <StatCard
          label="Root Causes Identified"
          value={kpis.rootCausesIdentified}
          subtitle="Verified diagnoses"
          icon={CheckCircle2}
        />
        <StatCard
          label="Pending Investigation"
          value={String(kpis.pendingInvestigation).padStart(2, '0')}
          subtitle="Awaiting triage"
          icon={Hourglass}
        />
        <StatCard
          label="High Confidence Findings"
          value={kpis.highConfidenceFindings}
          subtitle="Score >= 85%"
          icon={Target}
        />
        <StatCard
          label="Avg Investigation Time"
          value={`${kpis.avgInvestigationMinutes.toFixed(1)} min`}
          subtitle="Simulated correlation"
          icon={Clock}
          trend={{ direction: 'up', value: '-24%', label: 'Faster triage' }}
        />
      </div>

      {/* Trend & Category Summary Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Recent Investigation Trend (7 Days)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Daily initiated investigations vs identified root causes
              </p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend7d} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="rcaTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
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
                <Tooltip content={<ChartTooltip valueSuffix=" cases" />} />
                <Area
                  type="monotone"
                  dataKey="investigations"
                  name="Investigations"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                  fill="url(#rcaTrendFill)"
                />
                <Area
                  type="monotone"
                  dataKey="identified"
                  name="Causes Identified"
                  stroke="var(--status-success)"
                  strokeWidth={1.75}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Root Cause Category Summary
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Distribution across pipeline, infrastructure, schema, and upstream failure classes
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--accent-primary)]">
              48 total cases
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categorySummary}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-subtle)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  dataKey="category"
                  type="category"
                  width={185}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" cases" />} />
                <Bar
                  dataKey="count"
                  name="Cases"
                  fill="var(--accent-primary)"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
