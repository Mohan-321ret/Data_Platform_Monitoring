import {
  AlertTriangle,
  Award,
  Database,
  GitFork,
  Layers,
  ShieldCheck,
  Workflow,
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
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import type {
  LineageActivityPoint,
  LineageOverviewKPIs,
  StatusVariant,
} from '@/src/types';

interface LineageOverviewProps {
  kpis: LineageOverviewKPIs;
  activity7d: LineageActivityPoint[];
}

export function LineageOverview({ kpis, activity7d }: LineageOverviewProps) {
  const cards: Array<{
    title: string;
    value: string | number;
    description: string;
    icon: typeof Database;
    status: StatusVariant;
    statusLabel: string;
  }> = [
    {
      title: 'Total Data Sources',
      value: kpis.totalDataSources,
      description: 'Databases, APIs, & S3 stores',
      icon: Database,
      status: 'healthy',
      statusLabel: 'Connected',
    },
    {
      title: 'Total Datasets',
      value: kpis.totalDatasets,
      description: 'Cataloged medallion tables',
      icon: Layers,
      status: 'info',
      statusLabel: '+6 this week',
    },
    {
      title: 'Total Pipelines',
      value: kpis.totalPipelines,
      description: 'Ingestion & transform jobs',
      icon: Workflow,
      status: 'healthy',
      statusLabel: 'Tracked',
    },
    {
      title: 'Total Lineage Relationships',
      value: kpis.totalRelationships,
      description: 'Directed upstream/downstream edges',
      icon: GitFork,
      status: 'info',
      statusLabel: '+14 new links',
    },
    {
      title: 'Bronze Datasets',
      value: kpis.bronzeDatasets,
      description: 'Raw source landing tables',
      icon: Layers,
      status: 'neutral',
      statusLabel: 'Raw Tier',
    },
    {
      title: 'Silver Datasets',
      value: kpis.silverDatasets,
      description: 'Cleansed & validated tables',
      icon: ShieldCheck,
      status: 'healthy',
      statusLabel: 'Curated Tier',
    },
    {
      title: 'Gold Datasets',
      value: kpis.goldDatasets,
      description: 'Executive marts & aggregates',
      icon: Award,
      status: 'healthy',
      statusLabel: 'Analytics Tier',
    },
    {
      title: 'Active Lineage Alerts',
      value: String(kpis.activeLineageAlerts).padStart(2, '0'),
      description: 'Broken or unmapped links',
      icon: AlertTriangle,
      status: kpis.activeLineageAlerts > 0 ? 'warning' : 'healthy',
      statusLabel: kpis.activeLineageAlerts > 0 ? 'Review' : 'Clean',
    },
  ];

  return (
    <section aria-labelledby="dl-overview-heading" className="space-y-4">
      <div>
        <h2
          id="dl-overview-heading"
          className="text-base font-semibold text-[var(--text-primary)]"
        >
          Data Lineage Overview
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Platform-wide provenance coverage across sources, pipelines, medallion layers, and downstream BI consumers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
                    {card.title}
                  </span>
                </div>
                <StatusBadge status={card.status} label={card.statusLabel} />
              </div>

              <div className="mt-3">
                <div className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
                  {card.value}
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  {card.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Lineage Activity Trend (Last 7 Days)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Daily lineage mutations, schema dependency updates, and newly registered edges
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[var(--accent-primary)]">
            114 changes / 7d
          </span>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activity7d} margin={{ top: 6, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="dlActivityFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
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
              <Tooltip content={<ChartTooltip valueSuffix=" events" />} />
              <Area
                type="monotone"
                dataKey="changes"
                name="Total Changes"
                stroke="var(--accent-primary)"
                strokeWidth={2}
                fill="url(#dlActivityFill)"
              />
              <Area
                type="monotone"
                dataKey="newLinks"
                name="New Dependencies"
                stroke="var(--status-success)"
                strokeWidth={1.75}
                fill="transparent"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
