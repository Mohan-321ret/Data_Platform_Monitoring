import { useMemo, useState } from 'react';
import { Database, HardDrive, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, DataTable, StatusBadge } from '@/src/components/common';
import type {
  AIRiskLevel,
  DataVolumeForecastRecord,
  LayerVolumeComparison,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface DataVolumeForecastingProps {
  datasets: DataVolumeForecastRecord[];
  layerComparison: LayerVolumeComparison[];
}

const RISK_VARIANT: Record<AIRiskLevel, StatusVariant> = {
  Low: 'healthy',
  Medium: 'info',
  High: 'warning',
  Critical: 'critical',
};

export function DataVolumeForecasting({
  datasets,
  layerComparison,
}: DataVolumeForecastingProps) {
  const [selectedId, setSelectedId] = useState<string>(datasets[0]?.id ?? '');

  const selectedDataset = useMemo(
    () => datasets.find((d) => d.id === selectedId) ?? datasets[0],
    [datasets, selectedId]
  );

  const topGrowing = useMemo(
    () => [...datasets].sort((a, b) => b.dailyGrowthPct - a.dailyGrowthPct).slice(0, 4),
    [datasets]
  );

  const columns: TableColumn<DataVolumeForecastRecord>[] = [
    {
      key: 'datasetName',
      header: 'Dataset',
      sortable: true,
      sortAccessor: (row) => row.datasetName,
      render: (row) => (
        <div>
          <div className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {row.datasetName}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">{row.layer} Layer</div>
        </div>
      ),
    },
    {
      key: 'currentRecordsM',
      header: 'Current Records',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.currentRecordsM,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
          {row.currentRecordsM.toFixed(2)}M
        </span>
      ),
    },
    {
      key: 'dailyGrowthPct',
      header: 'Daily Growth',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.dailyGrowthPct,
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--accent-primary)]">
          +{row.dailyGrowthPct.toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'forecast7dRecordsM',
      header: '7d Forecast (Sim.)',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.forecast7dRecordsM,
      render: (row) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
          {row.forecast7dRecordsM.toFixed(2)}M
        </span>
      ),
    },
    {
      key: 'expectedStorageGrowthPct',
      header: 'Storage Growth',
      align: 'right',
      sortable: true,
      sortAccessor: (row) => row.expectedStorageGrowthPct,
      render: (row) => (
        <div className="text-right font-mono text-xs tabular-nums">
          <span className="text-[var(--text-primary)]">+{row.expectedStorageGrowthPct}%</span>
          <span className="block text-[11px] text-[var(--text-muted)]">
            {row.currentStorageGb} → {row.forecastedStorageGb} GB
          </span>
        </div>
      ),
    },
    {
      key: 'riskLevel',
      header: 'Risk',
      sortable: true,
      sortAccessor: (row) => row.riskLevel,
      render: (row) => (
        <StatusBadge status={RISK_VARIANT[row.riskLevel]} label={row.riskLevel} />
      ),
    },
  ];

  return (
    <section aria-labelledby="ai-volume-forecast-heading" className="space-y-5">
      <div>
        <h2
          id="ai-volume-forecast-heading"
          className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
        >
          <Database className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Data Volume Forecasting (Simulated)</span>
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Projected row count expansion and storage consumption across Bronze, Silver, and Gold medallion datasets. Select any dataset row to inspect its growth curve.
        </p>
      </div>

      {/* Charts Row: Selected Dataset Trend + Layer Comparison + Top Growing */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {selectedDataset && (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <div className="text-xs text-[var(--text-muted)]">
                  {selectedDataset.layer} Layer · Confidence {selectedDataset.confidencePct}%
                </div>
                <h3 className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                  {selectedDataset.datasetName} Growth Forecast
                </h3>
              </div>
              <StatusBadge
                status={RISK_VARIANT[selectedDataset.riskLevel]}
                label={`${selectedDataset.riskLevel} Risk`}
              />
            </div>

            <div className="mb-3 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2">
                <div className="text-[11px] text-[var(--text-muted)]">Current</div>
                <div className="font-mono font-semibold text-[var(--text-primary)]">
                  {selectedDataset.currentRecordsM}M rows
                </div>
              </div>
              <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2">
                <div className="text-[11px] text-[var(--text-muted)]">7d Forecast</div>
                <div className="font-mono font-semibold text-[var(--accent-primary)]">
                  {selectedDataset.forecast7dRecordsM}M rows
                </div>
              </div>
              <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2">
                <div className="text-[11px] text-[var(--text-muted)]">Storage</div>
                <div className="font-mono font-semibold text-[var(--text-primary)]">
                  {selectedDataset.forecastedStorageGb} GB
                </div>
              </div>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={selectedDataset.trend}
                  margin={{ top: 6, right: 12, left: -16, bottom: 0 }}
                >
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
                  <Tooltip content={<ChartTooltip valueSuffix="M rows" />} />
                  <Line
                    type="monotone"
                    dataKey="historicalM"
                    name="Historical"
                    stroke="var(--accent-primary)"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="predictedM"
                    name="Predicted (Simulated)"
                    stroke="var(--status-warning)"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Layer-wise Volume Comparison */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-4">
          <div className="mb-3">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
              <HardDrive className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Medallion Storage Forecast (TB)</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Current vs 30-day simulated layer volume comparison
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={layerComparison}
                margin={{ top: 6, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="layer"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" TB" />} />
                <Bar dataKey="currentTb" name="Current Storage" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="forecast30dTb" name="30d Forecast (Sim.)" fill="var(--status-warning)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Growing Datasets */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-3">
          <div className="mb-3">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
              <TrendingUp className="h-4 w-4 text-[var(--status-warning)]" aria-hidden="true" />
              <span>Top Growing Datasets</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)]">Ranked by simulated daily row velocity</p>
          </div>

          <div className="space-y-2.5 text-xs">
            {topGrowing.map((ds) => (
              <button
                key={ds.id}
                type="button"
                onClick={() => setSelectedId(ds.id)}
                className="flex w-full items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2 text-left hover:bg-[var(--bg-hover)]/50 cursor-pointer"
              >
                <div>
                  <div className="font-mono font-semibold text-[var(--text-primary)]">
                    {ds.datasetName}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {ds.layer} · +{ds.expectedStorageGrowthPct}% storage
                  </div>
                </div>
                <span className="font-mono font-semibold text-[var(--accent-primary)]">
                  +{ds.dailyGrowthPct}%/d
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={datasets}
        rowKey={(row) => row.id}
        onRowClick={(row) => setSelectedId(row.id)}
      />
    </section>
  );
}
