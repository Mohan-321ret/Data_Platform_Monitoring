import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileBarChart2,
  FileText,
  Info,
  Play,
  Plus,
  Trash2,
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
import {
  ChartTooltip,
  ConfirmationDialog,
  LoadingState,
  PageHeader,
  ReusableModal,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import { reportService } from '@/src/services/reportService';
import type {
  GeneratedReportPreview,
  PlatformEnvironment,
  ReportCategoryId,
  ReportFormat,
  ReportGenerationParams,
  ReportTemplate,
  ScheduledReport,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

const DATASETS_FILTER = [
  'All Monitored Datasets',
  'customer_silver',
  'customer_360',
  'sales_bronze',
  'erp_orders_raw',
  'inventory_gold',
];

const PIPELINES_FILTER = [
  'All Medallion Pipelines',
  'Customer Silver Transformation',
  'Sales Bronze Ingestion',
  'Inventory Gold Aggregation',
  'Marketing Attribution Sync',
];

export function ReportsPage() {
  useDocumentTitle('Reports & Analytics');
  const [searchParams] = useSearchParams();

  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [schedules, setSchedules] = useState<ScheduledReport[]>([]);
  const [loading, setLoading] = useState(true);

  const initialCategory = (searchParams.get('category') as ReportCategoryId) || 'enterprise_trust';
  const [params, setParams] = useState<ReportGenerationParams>({
    categoryId: initialCategory,
    dateRange: 'Last 7 days',
    dataset: 'All Monitored Datasets',
    pipeline: 'All Medallion Pipelines',
    environment: 'Production',
    format: 'CSV',
  });

  const [generating, setGenerating] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [previewReport, setPreviewReport] = useState<GeneratedReportPreview | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Schedule modal / history / delete state
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduledReport | null>(null);
  const [schName, setSchName] = useState('');
  const [schCat, setSchCat] = useState<ReportCategoryId>('enterprise_trust');
  const [schFreq, setSchFreq] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly');
  const [schRecipients, setSchRecipients] = useState('admin.user@aetheris-enterprise.io');
  const [schFormat, setSchFormat] = useState<ReportFormat>('CSV');

  const [historyTarget, setHistoryTarget] = useState<ScheduledReport | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScheduledReport | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const cat = await reportService.getReportsCatalog();
      setTemplates(cat.templates);
      setSchedules(cat.schedules);
      const defaultPreview = await reportService.generateReport({
        categoryId: initialCategory,
        dateRange: 'Last 7 days',
        dataset: 'All Monitored Datasets',
        pipeline: 'All Medallion Pipelines',
        environment: 'Production',
        format: 'CSV',
      });
      setPreviewReport(defaultPreview);
    } finally {
      setLoading(false);
    }
  }, [initialCategory]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const handleGenerate = async (overrideCategory?: ReportCategoryId) => {
    const nextParams: ReportGenerationParams = overrideCategory
      ? { ...params, categoryId: overrideCategory }
      : params;
    if (overrideCategory) {
      setParams(nextParams);
    }

    setGenerating(true);
    setProgressPct(25);
    const stepTimer = window.setInterval(() => {
      setProgressPct((p) => (p < 85 ? p + 20 : p));
    }, 90);

    try {
      const generated = await reportService.generateReport(nextParams);
      setProgressPct(100);
      setPreviewReport(generated);
      const cat = await reportService.getReportsCatalog();
      setTemplates(cat.templates);
      setNotice(
        nextParams.format === 'PDF'
          ? `Generated simulated interactive preview for "${generated.title}". PDF binary download is simulated in frontend-only mode; click Download CSV for an actual file.`
          : `Generated "${generated.title}" from live cross-module platform state.`
      );
    } finally {
      window.clearInterval(stepTimer);
      window.setTimeout(() => {
        setGenerating(false);
        setProgressPct(0);
      }, 220);
    }
  };

  const handleOpenCreateSchedule = () => {
    setEditingSchedule(null);
    setSchName('');
    setSchCat('enterprise_trust');
    setSchFreq('Weekly');
    setSchRecipients('admin.user@aetheris-enterprise.io, sarah.wilson@aetheris-enterprise.io');
    setSchFormat('CSV');
    setScheduleModalOpen(true);
  };

  const handleOpenEditSchedule = (item: ScheduledReport) => {
    setEditingSchedule(item);
    setSchName(item.name);
    setSchCat(item.categoryId);
    setSchFreq(item.frequency);
    setSchRecipients(item.recipients.join(', '));
    setSchFormat(item.format);
    setScheduleModalOpen(true);
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schName.trim()) return;
    const recipientList = schRecipients
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingSchedule) {
      const updated = await reportService.updateSchedule(editingSchedule.id, {
        name: schName.trim(),
        categoryId: schCat,
        frequency: schFreq,
        recipients: recipientList,
        format: schFormat,
      });
      setSchedules(updated);
      setNotice(`Updated scheduled report "${schName.trim()}".`);
    } else {
      const updated = await reportService.createSchedule({
        name: schName.trim(),
        categoryId: schCat,
        frequency: schFreq,
        recipients: recipientList,
        enabled: true,
        format: schFormat,
      });
      setSchedules(updated);
      setNotice(`Created simulated schedule "${schName.trim()}".`);
    }
    setScheduleModalOpen(false);
  };

  const handleToggleSchedule = async (id: string) => {
    const updated = await reportService.toggleSchedule(id);
    setSchedules(updated);
  };

  const handleDeleteSchedule = async () => {
    if (!deleteTarget) return;
    const updated = await reportService.deleteSchedule(deleteTarget.id);
    setSchedules(updated);
    setNotice(`Removed scheduled report "${deleteTarget.name}".`);
    setDeleteTarget(null);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Reports & Analytics"
          description="Generate cross-module executive trust reports, export real CSV datasets, and manage simulated scheduled deliveries."
          icon={FileBarChart2}
        />
        <LoadingState variant="page" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Reports & Analytics"
        description="Assemble live cross-module platform reports across Data Quality, Pipelines, Infrastructure, ML Predictions, Incidents, and Optimization."
        icon={FileBarChart2}
        actions={
          <Button size="sm" onClick={() => void handleGenerate()}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{generating ? 'Generating...' : 'Generate Active Report'}</span>
          </Button>
        }
      />

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Live Reporting Engine: Metrics, charts, and tables aggregate real in-memory workspace state across all platform modules. CSV exports download real files; PDF format provides a simulated preview notice.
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

      {/* 8 Available Report Category Cards */}
      <section aria-labelledby="reports-catalog-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="reports-catalog-heading"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Available Enterprise Report Templates ({templates.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {templates.map((tpl) => {
            const isSelected = params.categoryId === tpl.id;
            return (
              <Card
                key={tpl.id}
                className={cn(
                  'flex flex-col justify-between p-4 transition-colors',
                  isSelected && 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/20'
                )}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                      {tpl.category}
                    </span>
                    <BarChart3 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {tpl.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {tpl.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>Last: {tpl.lastGeneratedDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-7 text-xs"
                      onClick={() => void handleGenerate(tpl.id)}
                    >
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      <span>Preview</span>
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 h-7 text-xs"
                      onClick={() => void handleGenerate(tpl.id)}
                    >
                      <span>Generate</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Report Generation Workspace & Preview */}
      <section aria-labelledby="reports-workspace-heading" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Parameters Column */}
        <Card className="p-5 lg:col-span-4 space-y-4 h-fit">
          <div>
            <h2
              id="reports-workspace-heading"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Report Generation Workspace
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Configure filters, scope, and export format.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-medium text-[var(--text-secondary)]">
                Report Category
              </label>
              <select
                value={params.categoryId}
                onChange={(e) =>
                  setParams({ ...params, categoryId: e.target.value as ReportCategoryId })
                }
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-medium text-[var(--text-secondary)]">Date Range</label>
              <select
                value={params.dateRange}
                onChange={(e) =>
                  setParams({
                    ...params,
                    dateRange: e.target.value as ReportGenerationParams['dateRange'],
                  })
                }
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value="Last 24 hours">Last 24 hours</option>
                <option value="Last 7 days">Last 7 days</option>
                <option value="Last 30 days">Last 30 days</option>
                <option value="Quarter to date">Quarter to date</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-medium text-[var(--text-secondary)]">Dataset Scope</label>
              <select
                value={params.dataset}
                onChange={(e) => setParams({ ...params, dataset: e.target.value })}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                {DATASETS_FILTER.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-medium text-[var(--text-secondary)]">Pipeline Scope</label>
              <select
                value={params.pipeline}
                onChange={(e) => setParams({ ...params, pipeline: e.target.value })}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                {PIPELINES_FILTER.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-medium text-[var(--text-secondary)]">Environment</label>
                <select
                  value={params.environment}
                  onChange={(e) =>
                    setParams({
                      ...params,
                      environment: e.target.value as PlatformEnvironment,
                    })
                  }
                  className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
                >
                  <option value="Production">Production</option>
                  <option value="Staging">Staging</option>
                  <option value="Development">Development</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-medium text-[var(--text-secondary)]">Export Format</label>
                <select
                  value={params.format}
                  onChange={(e) =>
                    setParams({ ...params, format: e.target.value as ReportFormat })
                  }
                  className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
                >
                  <option value="CSV">CSV (Real Download)</option>
                  <option value="PDF">PDF (Simulated Preview)</option>
                </select>
              </div>
            </div>
          </div>

          {params.format === 'PDF' && (
            <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] text-amber-300">
              Simulated Option: PDF binary rendering is not attached in frontend-only mode. Preview renders live below; switch to CSV for a real file download.
            </div>
          )}

          {generating && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                <span>Aggregating module telemetry...</span>
                <span className="font-mono tabular-nums">{progressPct}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                <div
                  className="h-full bg-[var(--accent-primary)] transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          <Button
            className="w-full"
            disabled={generating}
            onClick={() => void handleGenerate()}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{generating ? 'Generating Report...' : 'Generate Report Preview'}</span>
          </Button>
        </Card>

        {/* Live Report Preview Column */}
        <Card className="p-5 lg:col-span-8 space-y-5">
          {previewReport ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                      {previewReport.category}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {previewReport.id} · {previewReport.generatedAt}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-[var(--text-primary)]">
                    {previewReport.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Scope: {previewReport.params.dateRange} · {previewReport.params.environment} ·{' '}
                    {previewReport.params.dataset}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => reportService.exportReportCsv(previewReport)}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download CSV</span>
                  </Button>
                  {previewReport.params.format === 'PDF' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setNotice(
                          'PDF export is simulated in frontend-only mode — use Download CSV for a local file export.'
                        )
                      }
                    >
                      <span>Simulated PDF Preview</span>
                    </Button>
                  )}
                </div>
              </div>

              {/* Preview KPIs */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {previewReport.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-3"
                  >
                    <p className="text-[11px] text-[var(--text-muted)]">{kpi.label}</p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                      {kpi.value}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                      {kpi.note}
                    </p>
                  </div>
                ))}
              </div>

              {/* Executive Summary Points */}
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Executive Summary
                </p>
                <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                  {previewReport.summaryPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Chart Visualization */}
              {previewReport.chartData.length > 0 && (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <p className="mb-3 text-xs font-semibold text-[var(--text-primary)]">
                    {previewReport.chartTitle}
                  </p>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={previewReport.chartData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--border-subtle)"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar
                          dataKey="primary"
                          name="Primary Metric"
                          fill="var(--accent-primary)"
                          radius={[4, 4, 0, 0]}
                        />
                        {previewReport.chartData.some((d) => d.secondary !== undefined) && (
                          <Bar
                            dataKey="secondary"
                            name="Secondary Metric"
                            fill="#10b981"
                            radius={[4, 4, 0, 0]}
                          />
                        )}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Tabular Report Data */}
              <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)]">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
                        {previewReport.tableHeaders.map((h) => (
                          <th
                            key={h}
                            className="px-3.5 py-2.5 font-semibold text-[var(--text-secondary)] whitespace-nowrap"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {previewReport.tableRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[var(--bg-hover)]/50">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-3.5 py-2.5 text-[var(--text-primary)] whitespace-nowrap"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </Card>
      </section>

      {/* Scheduled Reports Section */}
      <section aria-labelledby="scheduled-reports-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarClock
              className="h-4 w-4 text-[var(--accent-primary)]"
              aria-hidden="true"
            />
            <h2
              id="scheduled-reports-heading"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Scheduled Reports ({schedules.length})
            </h2>
          </div>
          <Button size="sm" variant="outline" onClick={handleOpenCreateSchedule}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Create Schedule</span>
          </Button>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60">
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Report Schedule
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Frequency
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Recipients
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Format
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Status
                  </th>
                  <th className="px-4 py-2.5 font-semibold text-[var(--text-secondary)]">
                    Next Run
                  </th>
                  <th className="px-4 py-2.5 text-right font-semibold text-[var(--text-secondary)]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {schedules.map((sch) => (
                  <tr key={sch.id} className="hover:bg-[var(--bg-hover)]/50">
                    <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                      {sch.name}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{sch.frequency}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      {sch.recipients.length} recipient(s)
                    </td>
                    <td className="px-4 py-3 font-mono text-[var(--text-primary)]">
                      {sch.format}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        status={sch.enabled ? 'healthy' : 'neutral'}
                        label={sch.enabled ? 'Enabled' : 'Disabled'}
                      />
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[var(--text-muted)]">
                      {sch.nextRunAt}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-[11px]"
                          onClick={() => void handleToggleSchedule(sch.id)}
                        >
                          {sch.enabled ? 'Disable' : 'Enable'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-[11px]"
                          onClick={() => setHistoryTarget(sch)}
                        >
                          Runs ({sch.historyRuns.length})
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-[11px]"
                          onClick={() => handleOpenEditSchedule(sch)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-[var(--status-error)]"
                          aria-label={`Delete ${sch.name}`}
                          onClick={() => setDeleteTarget(sch)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Create / Edit Schedule Modal */}
      <ReusableModal
        open={scheduleModalOpen}
        onOpenChange={setScheduleModalOpen}
        title={editingSchedule ? 'Edit Scheduled Report' : 'Create Scheduled Report'}
        description="Configure simulated automated report delivery schedules."
      >
        <form onSubmit={handleSaveSchedule} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-medium text-[var(--text-secondary)]">Schedule Name</label>
            <Input
              value={schName}
              onChange={(e) => setSchName(e.target.value)}
              placeholder="e.g. Weekly Executive Trust Summary"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-medium text-[var(--text-secondary)]">Report Type</label>
              <select
                value={schCat}
                onChange={(e) => setSchCat(e.target.value as ReportCategoryId)}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-medium text-[var(--text-secondary)]">Frequency</label>
              <select
                value={schFreq}
                onChange={(e) =>
                  setSchFreq(e.target.value as 'Daily' | 'Weekly' | 'Monthly')
                }
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-medium text-[var(--text-secondary)]">
              Recipients (comma-separated)
            </label>
            <Input
              value={schRecipients}
              onChange={(e) => setSchRecipients(e.target.value)}
              placeholder="ops@company.com, lead@company.com"
            />
          </div>

          <div className="space-y-1">
            <label className="font-medium text-[var(--text-secondary)]">Delivery Format</label>
            <select
              value={schFormat}
              onChange={(e) => setSchFormat(e.target.value as ReportFormat)}
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
            >
              <option value="CSV">CSV</option>
              <option value="PDF">PDF (Simulated)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setScheduleModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingSchedule ? 'Save Schedule' : 'Create Schedule'}
            </Button>
          </div>
        </form>
      </ReusableModal>

      {/* Previous Runs History Modal */}
      <ReusableModal
        open={Boolean(historyTarget)}
        onOpenChange={(o) => !o && setHistoryTarget(null)}
        title={historyTarget ? `Execution History — ${historyTarget.name}` : 'History'}
        description="Simulated scheduled delivery log."
        footer={
          <Button size="sm" onClick={() => setHistoryTarget(null)}>
            Close
          </Button>
        }
      >
        {historyTarget && (
          <div className="space-y-2 text-xs">
            {historyTarget.historyRuns.length === 0 ? (
              <p className="py-4 text-center text-[var(--text-muted)]">
                No simulated deliveries executed yet for this schedule.
              </p>
            ) : (
              historyTarget.historyRuns.map((run) => (
                <div
                  key={run.id}
                  className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2"
                >
                  <div>
                    <p className="font-mono font-medium text-[var(--text-primary)]">
                      {run.id} · {run.runAt}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      {run.format} · Sent to {run.recipientsCount} recipient(s)
                    </p>
                  </div>
                  <StatusBadge status="healthy" label={run.status} />
                </div>
              ))
            )}
          </div>
        )}
      </ReusableModal>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete Scheduled Report?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from simulated report schedules?`
            : ''
        }
        confirmLabel="Delete Schedule"
        variant="destructive"
        onConfirm={() => void handleDeleteSchedule()}
      />
    </div>
  );
}
