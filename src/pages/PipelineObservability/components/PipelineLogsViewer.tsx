import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Terminal } from 'lucide-react';
import { FilterDropdown, SearchInput, StatusBadge } from '@/src/components/common';
import type {
  FilterOption,
  LogLevel,
  MonitoredPipeline,
  PipelineLogEntry,
  StatusVariant,
} from '@/src/types';

interface PipelineLogsViewerProps {
  logs: PipelineLogEntry[];
  pipelines: MonitoredPipeline[];
  initialPipelineFilter?: string;
}

const LOG_LEVEL_VARIANT: Record<LogLevel, StatusVariant> = {
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'critical',
  DEBUG: 'neutral',
};

export function PipelineLogsViewer({
  logs,
  pipelines,
  initialPipelineFilter = 'all',
}: PipelineLogsViewerProps) {
  const [search, setSearch] = useState('');
  const [pipelineFilter, setPipelineFilter] = useState(initialPipelineFilter);
  const [levelFilter, setLevelFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [expandedLogIds, setExpandedLogIds] = useState<Record<string, boolean>>({});

  const pipelineOptions: FilterOption[] = [
    { value: 'all', label: 'All Pipelines', count: logs.length },
    ...pipelines.map((p) => ({
      value: p.id,
      label: p.name,
      count: logs.filter((l) => l.pipelineId === p.id).length,
    })),
  ];

  const levelOptions: FilterOption[] = [
    { value: 'all', label: 'All Levels', count: logs.length },
    { value: 'INFO', label: 'INFO', count: logs.filter((l) => l.level === 'INFO').length },
    { value: 'WARNING', label: 'WARNING', count: logs.filter((l) => l.level === 'WARNING').length },
    { value: 'ERROR', label: 'ERROR', count: logs.filter((l) => l.level === 'ERROR').length },
    { value: 'DEBUG', label: 'DEBUG', count: logs.filter((l) => l.level === 'DEBUG').length },
  ];

  const dateOptions: FilterOption[] = [
    { value: 'all', label: 'All Dates', count: logs.length },
    { value: 'Today', label: 'Today', count: logs.filter((l) => l.dateBucket === 'Today').length },
    { value: 'Yesterday', label: 'Yesterday', count: logs.filter((l) => l.dateBucket === 'Yesterday').length },
  ];

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (pipelineFilter !== 'all' && l.pipelineId !== pipelineFilter) return false;
      if (levelFilter !== 'all' && l.level !== levelFilter) return false;
      if (dateFilter !== 'all' && l.dateBucket !== dateFilter) return false;
      if (!q) return true;
      return (
        l.message.toLowerCase().includes(q) ||
        l.pipelineName.toLowerCase().includes(q) ||
        l.taskName.toLowerCase().includes(q) ||
        l.executionId.toLowerCase().includes(q)
      );
    });
  }, [logs, search, pipelineFilter, levelFilter, dateFilter]);

  const toggleExpand = (id: string) => {
    setExpandedLogIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section aria-labelledby="po-logs-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="po-logs-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Pipeline Logs &amp; Error Monitoring
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Search structured execution events across INFO, WARNING, ERROR, and DEBUG streams. Click any entry to expand execution context.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search message, task, exec ID..."
            className="w-60"
          />
          <FilterDropdown
            label="Pipeline"
            options={pipelineOptions}
            selectedValue={pipelineFilter}
            onSelect={setPipelineFilter}
          />
          <FilterDropdown
            label="Level"
            options={levelOptions}
            selectedValue={levelFilter}
            onSelect={setLevelFilter}
          />
          <FilterDropdown
            label="Date"
            options={dateOptions}
            selectedValue={dateFilter}
            onSelect={setDateFilter}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 px-4 py-2 text-xs font-semibold text-[var(--text-secondary)]">
          <span className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Execution Log Stream</span>
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {filteredLogs.length} entries
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              No logs match the selected filters.
            </div>
          ) : (
            filteredLogs.map((log) => {
              const isExpanded = Boolean(expandedLogIds[log.id]);
              return (
                <div key={log.id} className="text-xs">
                  <button
                    type="button"
                    onClick={() => toggleExpand(log.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-left hover:bg-[var(--bg-hover)]/50 transition-colors cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                      )}
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {log.dateBucket} {log.timestamp}
                      </span>
                      <StatusBadge status={LOG_LEVEL_VARIANT[log.level]} label={log.level} />
                      <span className="font-semibold text-[var(--text-primary)]">
                        {log.pipelineName}
                      </span>
                      <span className="rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                        {log.taskName}
                      </span>
                      <span className="text-[var(--text-primary)]">{log.message}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {log.executionId}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/30 px-10 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      <div>
                        <span className="text-[var(--text-muted)]">Execution Context: </span>
                        {log.details}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
