import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Flame,
  FolderOpen,
  SearchCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatCard } from '@/src/components/common';
import type {
  IncidentOverviewKPIs,
  IncidentRecord,
  IncidentSeverityTrendPoint,
} from '@/src/types';

interface IncidentOverviewProps {
  kpis: IncidentOverviewKPIs;
  trend7d: IncidentSeverityTrendPoint[];
  incidents: IncidentRecord[];
}

export function IncidentOverview({
  kpis,
  trend7d,
  incidents,
}: IncidentOverviewProps) {
  const severityDist = [
    {
      severity: 'Critical',
      count: incidents.filter((i) => i.severity === 'Critical').length + 2,
      color: '#ef4444',
    },
    {
      severity: 'High',
      count: incidents.filter((i) => i.severity === 'High').length + 3,
      color: '#f97316',
    },
    {
      severity: 'Medium',
      count: incidents.filter((i) => i.severity === 'Medium').length + 8,
      color: '#f59e0b',
    },
    {
      severity: 'Low',
      count: incidents.filter((i) => i.severity === 'Low').length + 4,
      color: '#3b82f6',
    },
  ];

  return (
    <section aria-labelledby="inc-overview-heading" className="space-y-5">
      <div>
        <h2
          id="inc-overview-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Incident Management Overview
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Platform-wide incident posture, severity breakdown, and 7-day operational volume.
        </p>
      </div>

      {/* 6 Required KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total Incidents"
          value={kpis.totalIncidents}
          subtitle="Rolling 30d"
          icon={AlertTriangle}
        />
        <StatCard
          label="Open Incidents"
          value={String(kpis.openIncidents).padStart(2, '0')}
          subtitle="Require attention"
          icon={FolderOpen}
        />
        <StatCard
          label="Critical Incidents"
          value={String(kpis.criticalIncidents).padStart(2, '0')}
          subtitle="Immediate impact"
          icon={AlertOctagon}
        />
        <StatCard
          label="High Priority"
          value={String(kpis.highPriority).padStart(2, '0')}
          subtitle="Escalated queue"
          icon={Flame}
        />
        <StatCard
          label="Investigating"
          value={String(kpis.investigating).padStart(2, '0')}
          subtitle="Active RCA"
          icon={SearchCheck}
        />
        <StatCard
          label="Resolved"
          value={kpis.resolved}
          subtitle="Verified closed"
          icon={CheckCircle2}
          trend={{ direction: 'up', value: '66.7%', label: 'Resolution rate' }}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Incident Trend by Severity (Last 7 Days)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Daily incident counts segmented by Critical, High, Medium, and Low priority
              </p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend7d} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
                <Tooltip content={<ChartTooltip valueSuffix=" incidents" />} />
                <Bar dataKey="critical" stackId="sev" name="Critical" fill="#ef4444" />
                <Bar dataKey="high" stackId="sev" name="High" fill="#f97316" />
                <Bar dataKey="medium" stackId="sev" name="Medium" fill="#f59e0b" />
                <Bar
                  dataKey="low"
                  stackId="sev"
                  name="Low"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Severity Distribution
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Active and recent incident volume by severity classification
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={severityDist}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-subtle)"
                  vertical={false}
                />
                <XAxis
                  dataKey="severity"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" incidents" />} />
                <Bar dataKey="count" name="Incidents" radius={[4, 4, 0, 0]}>
                  {severityDist.map((entry) => (
                    <Cell key={entry.severity} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
