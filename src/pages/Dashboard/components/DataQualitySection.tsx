import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, DataTable, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import type {
  DataQualityOverviewData,
  QualityAlertRecord,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface DataQualitySectionProps {
  data: DataQualityOverviewData;
}

const SEVERITY_VARIANT: Record<QualityAlertRecord['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const ALERT_STATUS_VARIANT: Record<QualityAlertRecord['status'], StatusVariant> = {
  Open: 'critical',
  Investigating: 'warning',
  Resolved: 'healthy',
};

export function DataQualitySection({ data }: DataQualitySectionProps) {
  const navigate = useNavigate();

  const alertColumns: TableColumn<QualityAlertRecord>[] = [
    {
      key: 'dataset',
      header: 'Dataset',
      sortable: true,
      sortAccessor: (row) => row.dataset,
      render: (row) => (
        <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
          {row.dataset}
        </span>
      ),
    },
    {
      key: 'issueType',
      header: 'Issue Type',
      sortable: true,
      sortAccessor: (row) => row.issueType,
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">{row.issueType}</span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      sortAccessor: (row) => row.severity,
      render: (row) => (
        <StatusBadge status={SEVERITY_VARIANT[row.severity]} label={row.severity} />
      ),
    },
    {
      key: 'detectedAt',
      header: 'Detected At',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
          {row.detectedAt}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge status={ALERT_STATUS_VARIANT[row.status]} label={row.status} />
      ),
    },
  ];

  return (
    <section aria-labelledby="data-quality-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[var(--status-success)]" aria-hidden="true" />
          <h2
            id="data-quality-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Data Quality Overview
          </h2>
        </div>
        <Button variant="ghost" size="sm" onClick={() => navigate('/data-quality')}>
          <span>Open Data Quality</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <div className="text-xs text-[var(--text-secondary)]">Overall Quality Score</div>
          <div className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[var(--status-success)]">
            {data.overallScore.toFixed(1)}%
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-[var(--text-secondary)]">Datasets Monitored</div>
          <div className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
            {data.totalDatasets}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-[var(--text-secondary)]">Datasets With Issues</div>
          <div className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[var(--status-warning)]">
            {String(data.datasetsWithIssues).padStart(2, '0')}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-[var(--text-secondary)]">Validation Failures</div>
          <div className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[var(--status-error)]">
            {data.totalValidationFailures}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Quality Trend Line Chart */}
        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <CardTitle>Data Quality Score Trend</CardTitle>
            <CardDescription>
              Composite quality score and rule assertion pass rate over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.trend}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--border-subtle)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[90, 100]}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip valueSuffix="%" />} />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Quality Score"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#22c55e' }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="passRate"
                    name="Rule Pass Rate"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Quality Issue Breakdown */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle>Quality Issue Breakdown</CardTitle>
            <CardDescription>
              Distribution of detected anomalies by validation rule category
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.issueBreakdown.map((issue) => (
              <div key={issue.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-primary)]">
                    {issue.label}
                  </span>
                  <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                    {issue.count} issues ({issue.percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                    style={{ width: `${issue.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Data Quality Alerts Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Recent Data Quality Alerts</CardTitle>
              <CardDescription>
                Select any dataset alert to inspect column diagnostics in Data Quality
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={alertColumns}
            data={data.recentAlerts}
            rowKey={(row) => row.id}
            onRowClick={() => navigate('/data-quality')}
          />
        </CardContent>
      </Card>
    </section>
  );
}
