import { useState } from 'react';
import { Calendar, Download, LayoutDashboard, PlayCircle, RefreshCw } from 'lucide-react';
import { PageHeader, ReusableModal } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type { CustomDateRange, DateRangeKey } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface DashboardHeaderProps {
  dateRange: DateRangeKey;
  customRange: CustomDateRange;
  lastUpdated: string;
  isRefreshing: boolean;
  demoActive?: boolean;
  onRunDemo?: () => void;
  onDateRangeChange: (range: DateRangeKey, custom?: CustomDateRange) => void;
  onRefresh: () => void;
  onExport: () => void;
}

const RANGE_OPTIONS: { key: DateRangeKey; label: string; shortLabel: string }[] = [
  { key: '24h', label: 'Last 24 hours', shortLabel: '24h' },
  { key: '7d', label: 'Last 7 days', shortLabel: '7d' },
  { key: '30d', label: 'Last 30 days', shortLabel: '30d' },
  { key: 'custom', label: 'Custom range', shortLabel: 'Custom' },
];

export function DashboardHeader({
  dateRange,
  customRange,
  lastUpdated,
  isRefreshing,
  demoActive = false,
  onRunDemo,
  onDateRangeChange,
  onRefresh,
  onExport,
}: DashboardHeaderProps) {
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(customRange.startDate);
  const [draftEnd, setDraftEnd] = useState(customRange.endDate);

  const formattedUpdated = new Date(lastUpdated).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const handleRangeSelect = (key: DateRangeKey) => {
    if (key === 'custom') {
      setDraftStart(customRange.startDate);
      setDraftEnd(customRange.endDate);
      setCustomModalOpen(true);
    } else {
      onDateRangeChange(key);
    }
  };

  const handleApplyCustomRange = () => {
    onDateRangeChange('custom', {
      startDate: draftStart || customRange.startDate,
      endDate: draftEnd || customRange.endDate,
    });
    setCustomModalOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Enterprise Command Center"
        description="Monitor data reliability, pipeline performance, infrastructure health and predictive intelligence from a unified workspace."
        icon={LayoutDashboard}
        meta={`Last updated ${formattedUpdated}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* Date Range Segmented Selector */}
            <div
              role="group"
              aria-label="Select time window"
              className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
            >
              {RANGE_OPTIONS.map((option) => {
                const isActive = dateRange === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => handleRangeSelect(option.key)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                      isActive
                        ? 'bg-[var(--bg-active)] text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    )}
                    title={option.label}
                  >
                    {option.key === 'custom' && (
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">{option.label}</span>
                    <span className="sm:hidden">{option.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isRefreshing}
              aria-label="Refresh dashboard metrics"
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </Button>

            {onRunDemo && !demoActive && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRunDemo}
                className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10"
              >
                <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Run Demo Scenario</span>
              </Button>
            )}

            <Button variant="default" size="sm" onClick={onExport}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </Button>
          </div>
        }
      />

      {dateRange === 'custom' && (
        <div className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs text-[var(--text-secondary)]">
          <span>
            Active custom telemetry window:{' '}
            <strong className="font-mono font-medium text-[var(--text-primary)]">
              {customRange.startDate}
            </strong>{' '}
            to{' '}
            <strong className="font-mono font-medium text-[var(--text-primary)]">
              {customRange.endDate}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setCustomModalOpen(true)}
            className="font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
          >
            Edit dates
          </button>
        </div>
      )}

      <ReusableModal
        open={customModalOpen}
        onOpenChange={setCustomModalOpen}
        title="Custom Date Range"
        description="Select start and end dates to scope simulated command center telemetry."
        footer={
          <>
            <Button variant="outline" onClick={() => setCustomModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleApplyCustomRange}>Apply Range</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="custom-range-start"
              className="text-xs font-medium text-[var(--text-secondary)]"
            >
              Start Date
            </label>
            <Input
              id="custom-range-start"
              type="date"
              value={draftStart}
              onChange={(e) => setDraftStart(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="custom-range-end"
              className="text-xs font-medium text-[var(--text-secondary)]"
            >
              End Date
            </label>
            <Input
              id="custom-range-end"
              type="date"
              value={draftEnd}
              onChange={(e) => setDraftEnd(e.target.value)}
            />
          </div>
        </div>
      </ReusableModal>
    </>
  );
}
