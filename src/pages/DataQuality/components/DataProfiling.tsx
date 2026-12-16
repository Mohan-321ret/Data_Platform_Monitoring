import { useEffect, useState } from 'react';
import { BarChart3, Columns3, CopyCheck, Hash, Rows3, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltip, FilterDropdown, StatusBadge } from '@/src/components/common';
import type { ColumnProfile, DatasetProfile, FilterOption } from '@/src/types';
import { ColumnProfileTable } from './ColumnProfileTable';

interface DataProfilingProps {
  profiles: DatasetProfile[];
  initialDatasetName?: string;
}

const PIE_COLORS = [
  'var(--accent-primary)',
  'var(--status-success)',
  'var(--status-warning)',
  'var(--status-info)',
];

export function DataProfiling({
  profiles,
  initialDatasetName,
}: DataProfilingProps) {
  const [selectedDatasetName, setSelectedDatasetName] = useState<string>(
    initialDatasetName && profiles.some((p) => p.datasetName === initialDatasetName)
      ? initialDatasetName
      : profiles[0]?.datasetName ?? 'customer_cleaned'
  );

  useEffect(() => {
    if (
      initialDatasetName &&
      profiles.some((p) => p.datasetName === initialDatasetName)
    ) {
      setSelectedDatasetName(initialDatasetName);
    }
  }, [initialDatasetName, profiles]);

  const activeProfile =
    profiles.find((p) => p.datasetName === selectedDatasetName) ?? profiles[0];

  const [selectedColName, setSelectedColName] = useState<string>(
    activeProfile?.columns[2]?.columnName ?? activeProfile?.columns[0]?.columnName ?? ''
  );

  useEffect(() => {
    if (activeProfile && !activeProfile.columns.some((c) => c.columnName === selectedColName)) {
      setSelectedColName(
        activeProfile.columns[2]?.columnName ?? activeProfile.columns[0]?.columnName ?? ''
      );
    }
  }, [activeProfile, selectedColName]);

  if (!activeProfile) return null;

  const selectedColumn: ColumnProfile =
    activeProfile.columns.find((c) => c.columnName === selectedColName) ??
    activeProfile.columns[0];

  const datasetOptions: FilterOption[] = profiles.map((p) => ({
    value: p.datasetName,
    label: `${p.datasetName} (${p.layer})`,
    count: p.columnCount,
  }));

  const nullChartData = activeProfile.columns.map((c) => ({
    column: c.columnName,
    nullCount: c.nullCount,
    nullPct: c.nullPercentage,
  }));

  const completenessChartData = activeProfile.columns.map((c) => ({
    column: c.columnName,
    completeness: c.completenessPct,
  }));

  return (
    <section aria-labelledby="dq-profiling-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dq-profiling-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Dataset &amp; Column Data Profiling
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Inspect statistical distributions, null density, cardinality, and column completeness. Click any column row to inspect its value distribution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterDropdown
            label="Dataset"
            options={datasetOptions}
            selectedValue={activeProfile.datasetName}
            onSelect={setSelectedDatasetName}
          />
          <StatusBadge status="info" label={`Profiled ${activeProfile.lastProfiledAt}`} />
        </div>
      </div>

      {/* Dataset Summary Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Rows3 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Row Count</span>
          </div>
          <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {activeProfile.rowCount.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Columns3 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Column Count</span>
          </div>
          <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {activeProfile.columnCount}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <BarChart3 className="h-3.5 w-3.5 text-[var(--status-warning)]" aria-hidden="true" />
            <span>Null Values</span>
          </div>
          <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {activeProfile.totalNullValues.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <CopyCheck className="h-3.5 w-3.5 text-[var(--status-error)]" aria-hidden="true" />
            <span>Duplicate Records</span>
          </div>
          <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {activeProfile.duplicateRecords.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" />
            <span>Unique Key Ratio</span>
          </div>
          <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[var(--status-success)]">
            {activeProfile.uniqueKeyRatio.toFixed(2)}%
          </div>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Hash className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Distinct Values</span>
          </div>
          <div className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
            {activeProfile.distinctValuesTotal.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Column-Level Profiling Table */}
      <ColumnProfileTable
        columns={activeProfile.columns}
        selectedColumnName={selectedColumn.columnName}
        onSelectColumn={(col) => setSelectedColName(col.columnName)}
      />

      {/* 4 Required Profiling Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Null Distribution Chart */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Null Distribution by Column
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Count of null / missing observations per profiled column
          </p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={nullChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="column"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" nulls" />} />
                <Bar dataKey="nullCount" name="Null Count" fill="var(--status-warning)" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Value Distribution Chart for Selected Column */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Value Distribution: <span className="font-mono text-[var(--accent-primary)]">{selectedColumn.columnName}</span>
              </h3>
              <p className="mb-3 text-xs text-[var(--text-muted)]">
                Top observed buckets / value groups for the selected column
              </p>
            </div>
            <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
              {selectedColumn.dataType}
            </span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={selectedColumn.topValues}
                layout="vertical"
                margin={{ top: 4, right: 18, left: 16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={120}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip valueSuffix=" rows" />} />
                <Bar dataKey="count" name="Rows" fill="var(--accent-primary)" radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Data Type Distribution */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Data Type Distribution
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Schema column breakdown by physical data type
          </p>
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activeProfile.dataTypeBreakdown}
                    dataKey="count"
                    nameKey="type"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={68}
                    paddingAngle={3}
                  >
                    {activeProfile.dataTypeBreakdown.map((entry, idx) => (
                      <Cell key={entry.type} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip valueSuffix=" cols" />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-xs">
              {activeProfile.dataTypeBreakdown.map((item, idx) => (
                <div
                  key={item.type}
                  className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-1.5 last:border-b-0"
                >
                  <span className="flex items-center gap-2 font-mono text-[var(--text-primary)]">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      aria-hidden="true"
                    />
                    <span>{item.type}</span>
                  </span>
                  <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                    {item.count} {item.count === 1 ? 'column' : 'columns'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Column Completeness Chart */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Column Completeness (%)
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Percentage of populated non-null rows across all profiled attributes
          </p>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completenessChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis
                  dataKey="column"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border-subtle)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[95, 100]}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<ChartTooltip valueSuffix="%" />} />
                <Bar dataKey="completeness" name="Completeness" fill="var(--status-success)" radius={[4, 4, 0, 0]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
