import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  HardDrive,
  MemoryStick,
  Network,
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
import { ChartTooltip, ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import type { ResourceIntelligenceOverviewData, ResourceMetricCardData } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface ResourceIntelligenceSectionProps {
  data: ResourceIntelligenceOverviewData;
}

const RESOURCE_ICONS: Record<ResourceMetricCardData['id'], typeof Cpu> = {
  cpu: Cpu,
  memory: MemoryStick,
  disk: HardDrive,
  network: Network,
};

export function ResourceIntelligenceSection({ data }: ResourceIntelligenceSectionProps) {
  const navigate = useNavigate();
  const [bottleneckModalOpen, setBottleneckModalOpen] = useState(false);

  return (
    <section aria-labelledby="resource-intelligence-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2
            id="resource-intelligence-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Resource Intelligence Overview
          </h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/resource-intelligence')}
        >
          <span>Open Resource Intelligence</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>

      {/* 4 Resource Cards: CPU, Memory, Disk, Network */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.metrics.map((metric) => {
          const Icon = RESOURCE_ICONS[metric.id];
          const barColor =
            metric.status === 'warning'
              ? 'bg-[var(--status-warning)]'
              : metric.status === 'critical'
              ? 'bg-[var(--status-error)]'
              : 'bg-[var(--accent-primary)]';

          return (
            <button
              key={metric.id}
              type="button"
              onClick={() => navigate('/resource-intelligence')}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-lg cursor-pointer"
            >
              <Card className="h-full p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                    <Icon className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                    <span>{metric.label}</span>
                  </span>
                  <StatusBadge status={metric.status} label={metric.statusLabel} />
                </div>

                <div className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {metric.currentValue}
                </div>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                  <div
                    className={cn('h-full rounded-full transition-all duration-300', barColor)}
                    style={{ width: `${metric.numericPercent}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                  <span>Peak: {metric.peakValue}</span>
                  <span>Avg: {metric.averageValue}</span>
                </div>
              </Card>
            </button>
          );
        })}
      </div>

      {/* Resource Utilization Chart + Bottleneck Alert Card */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Resource Utilization Trends</CardTitle>
                <CardDescription>
                  Historical CPU, Memory, and Disk utilization percentages across cluster nodes
                </CardDescription>
              </div>
              <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-[#f59e0b]" aria-hidden="true" />
                  <span>Memory %</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-[#3b82f6]" aria-hidden="true" />
                  <span>CPU %</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-[#22c55e]" aria-hidden="true" />
                  <span>Disk %</span>
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[225px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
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
                    domain={[0, 100]}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip valueSuffix="%" />} />
                  <Area
                    type="monotone"
                    dataKey="memory"
                    name="Memory"
                    stroke="#f59e0b"
                    fill="#f59e0b"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="cpu"
                    name="CPU"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="disk"
                    name="Disk"
                    stroke="#22c55e"
                    fill="#22c55e"
                    fillOpacity={0.08}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Resource Bottleneck Alert Card */}
        <Card className="flex flex-col justify-between lg:col-span-4">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-warning)]">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Resource Bottleneck Alert</span>
              </span>
              <StatusBadge status="warning" label={`Risk: ${data.bottleneck.riskLevel}`} />
            </div>
            <CardTitle className="pt-2 text-base">{data.bottleneck.pipelineName}</CardTitle>
            <CardDescription>{data.bottleneck.summary}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3 border-y border-[var(--border-subtle)] py-3">
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Current Memory
                </div>
                <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[var(--status-warning)]">
                  {data.bottleneck.currentMemoryGb} GB
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Historical Average
                </div>
                <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                  {data.bottleneck.historicalAvgGb} GB
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="font-mono">{data.bottleneck.clusterNode}</span>
              <span className="font-mono tabular-nums">{data.bottleneck.detectedAt}</span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setBottleneckModalOpen(true)}
              >
                View details
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => navigate('/resource-intelligence')}
              >
                Inspect
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottleneck Details Modal */}
      <ReusableModal
        open={bottleneckModalOpen}
        onOpenChange={setBottleneckModalOpen}
        title="Resource Bottleneck Analysis"
        description={data.bottleneck.pipelineName}
        footer={
          <>
            <Button variant="outline" onClick={() => setBottleneckModalOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setBottleneckModalOpen(false);
                navigate('/resource-intelligence');
              }}
            >
              Open Resource Intelligence
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <span className="text-xs text-[var(--text-secondary)]">Cluster Pool</span>
            <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
              {data.bottleneck.clusterNode}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Current</div>
              <div className="font-mono text-base font-semibold tabular-nums text-[var(--status-warning)]">
                {data.bottleneck.currentMemoryGb} GB
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Baseline</div>
              <div className="font-mono text-base font-semibold tabular-nums text-[var(--text-primary)]">
                {data.bottleneck.historicalAvgGb} GB
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Risk Level</div>
              <div className="mt-0.5">
                <StatusBadge status="warning" label={data.bottleneck.riskLevel} />
              </div>
            </div>
          </div>
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="block mb-1 text-[var(--text-primary)]">
              Optimization Recommendation
            </strong>
            {data.bottleneck.recommendation}
          </div>
        </div>
      </ReusableModal>
    </section>
  );
}
