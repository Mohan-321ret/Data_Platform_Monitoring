import {
  Activity,
  Award,
  CheckCircle2,
  Database,
  Layers,
  ShieldCheck,
  Workflow,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, StatusBadge } from '@/src/components/common';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import {
  ENGINEERING_OVERVIEW_BASELINES,
  INITIAL_PIPELINES,
} from '@/src/mock-data/dataEngineering';
import type {
  DataPipeline,
  EngineeringTrendPoint,
  PipelineExecutionRecordDE,
} from '@/src/types';

interface OverviewSectionProps {
  pipelines: DataPipeline[];
  executions: PipelineExecutionRecordDE[];
  trend: EngineeringTrendPoint[];
}

export function OverviewSection({
  pipelines,
  executions,
  trend,
}: OverviewSectionProps) {
  // Reflect session additions/deletions and simulated runs on top of enterprise baseline
  const pipelineDelta = pipelines.length - INITIAL_PIPELINES.length;
  const totalPipelines = Math.max(0, ENGINEERING_OVERVIEW_BASELINES.totalPipelines + pipelineDelta);
  const activePipelines = Math.max(
    0,
    ENGINEERING_OVERVIEW_BASELINES.activePipelines +
      pipelines.filter((p) => p.status === 'Active' || p.status === 'Running').length -
      INITIAL_PIPELINES.filter((p) => p.status === 'Active' || p.status === 'Running').length
  );

  const simSuccessCount = executions.filter(
    (e) => e.triggerType === 'Simulator' && e.status === 'Success'
  ).length;
  const simFailedCount = executions.filter(
    (e) => e.triggerType === 'Simulator' && e.status === 'Failed'
  ).length;

  const successfulToday = ENGINEERING_OVERVIEW_BASELINES.successfulRunsToday + simSuccessCount;
  const failedToday = ENGINEERING_OVERVIEW_BASELINES.failedRunsToday + simFailedCount;

  const kpiCards = [
    {
      label: 'Total Pipelines',
      value: String(totalPipelines),
      icon: Workflow,
      status: 'info' as const,
      statusLabel: 'Registered',
    },
    {
      label: 'Active Pipelines',
      value: String(activePipelines).padStart(2, '0'),
      icon: Activity,
      status: 'healthy' as const,
      statusLabel: 'Running',
    },
    {
      label: 'Total Datasets',
      value: String(ENGINEERING_OVERVIEW_BASELINES.totalDatasets),
      icon: Database,
      status: 'info' as const,
      statusLabel: 'Cataloged',
    },
    {
      label: 'Bronze Datasets',
      value: String(ENGINEERING_OVERVIEW_BASELINES.bronzeDatasets),
      icon: Layers,
      status: 'warning' as const,
      statusLabel: 'Raw Zone',
    },
    {
      label: 'Silver Datasets',
      value: String(ENGINEERING_OVERVIEW_BASELINES.silverDatasets),
      icon: ShieldCheck,
      status: 'neutral' as const,
      statusLabel: 'Cleaned Zone',
    },
    {
      label: 'Gold Datasets',
      value: String(ENGINEERING_OVERVIEW_BASELINES.goldDatasets),
      icon: Award,
      status: 'healthy' as const,
      statusLabel: 'Curated Zone',
    },
    {
      label: 'Successful Runs Today',
      value: String(successfulToday),
      icon: CheckCircle2,
      status: 'healthy' as const,
      statusLabel: 'Nominal',
    },
    {
      label: 'Failed Runs Today',
      value: String(failedToday).padStart(2, '0'),
      icon: XCircle,
      status: failedToday > 0 ? ('critical' as const) : ('healthy' as const),
      statusLabel: failedToday > 0 ? 'Attention' : 'Clear',
    },
  ];

  return (
    <section aria-label="Data Engineering Overview" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
                  {card.value}
                </span>
                <StatusBadge status={card.status} label={card.statusLabel} />
              </div>
            </Card>
          );
        })}
      </div>

      {/* 7-Day Execution Trend Chart */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>7-Day Pipeline Execution Trend</CardTitle>
              <CardDescription>
                Daily successful vs. failed Medallion ETL executions over the past 7 days
              </CardDescription>
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-[#22c55e]" aria-hidden="true" />
                <span>Successful</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-[#ef4444]" aria-hidden="true" />
                <span>Failed</span>
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={trend}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 3"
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
                <Tooltip content={<ChartTooltip valueSuffix=" runs" />} />
                <Bar
                  dataKey="successful"
                  name="Successful"
                  fill="#22c55e"
                  radius={[3, 3, 0, 0]}
                  barSize={24}
                />
                <Bar
                  dataKey="failed"
                  name="Failed"
                  fill="#ef4444"
                  radius={[3, 3, 0, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
