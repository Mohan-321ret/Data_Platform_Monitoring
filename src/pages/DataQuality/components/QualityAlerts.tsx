import { useMemo, useState } from 'react';
import { Bell, Check, CheckCircle2, Eye } from 'lucide-react';
import {
  FilterDropdown,
  ReusableModal,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  AlertWorkflowStatus,
  FilterOption,
  QualityAlert,
  StatusVariant,
} from '@/src/types';

interface QualityAlertsProps {
  alerts: QualityAlert[];
  onUpdateStatus: (id: string, status: AlertWorkflowStatus) => Promise<void>;
}

const SEVERITY_VARIANT: Record<QualityAlert['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const ALERT_STATUS_VARIANT: Record<AlertWorkflowStatus, StatusVariant> = {
  Active: 'critical',
  Acknowledged: 'warning',
  Resolved: 'healthy',
};

export function QualityAlerts({ alerts, onUpdateStatus }: QualityAlertsProps) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedAlert, setSelectedAlert] = useState<QualityAlert | null>(null);

  const severityOptions: FilterOption[] = [
    { value: 'all', label: 'All Severities', count: alerts.length },
    { value: 'Critical', label: 'Critical', count: alerts.filter((a) => a.severity === 'Critical').length },
    { value: 'High', label: 'High', count: alerts.filter((a) => a.severity === 'High').length },
    { value: 'Medium', label: 'Medium', count: alerts.filter((a) => a.severity === 'Medium').length },
    { value: 'Low', label: 'Low', count: alerts.filter((a) => a.severity === 'Low').length },
  ];

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All States', count: alerts.length },
    { value: 'Active', label: 'Active', count: alerts.filter((a) => a.status === 'Active').length },
    {
      value: 'Acknowledged',
      label: 'Acknowledged',
      count: alerts.filter((a) => a.status === 'Acknowledged').length,
    },
    { value: 'Resolved', label: 'Resolved', count: alerts.filter((a) => a.status === 'Resolved').length },
  ];

  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((a) => {
      if (severityFilter !== 'all' && a.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.datasetName.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q)
      );
    });
  }, [alerts, search, severityFilter, statusFilter]);

  return (
    <section aria-labelledby="dq-alerts-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dq-alerts-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Quality Alerts &amp; Notifications
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Real-time rule violations, schema drift alerts, and SLA breach notifications across monitored datasets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search alert, dataset..."
            className="w-60"
          />
          <FilterDropdown
            label="Severity"
            options={severityOptions}
            selectedValue={severityFilter}
            onSelect={setSeverityFilter}
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={setStatusFilter}
          />
        </div>
      </div>

      <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {filteredAlerts.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            No quality alerts match the current filters.
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className="flex flex-col justify-between gap-3 p-4 hover:bg-[var(--bg-hover)]/40 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Bell className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span className="font-mono text-xs text-[var(--text-muted)]">{alert.id}</span>
                  <StatusBadge status={SEVERITY_VARIANT[alert.severity]} label={alert.severity} />
                  <StatusBadge status={ALERT_STATUS_VARIANT[alert.status]} label={alert.status} />
                  <span className="rounded bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                    {alert.category}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {alert.title}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{alert.message}</p>
                <div className="font-mono text-[11px] text-[var(--text-muted)]">
                  Dataset: {alert.datasetName} • Owner: {alert.owner} • Detected {alert.detectedAt}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedAlert(alert)}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View Alert</span>
                </Button>
                {alert.status === 'Active' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void onUpdateStatus(alert.id, 'Acknowledged')}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Acknowledge</span>
                  </Button>
                )}
                {alert.status !== 'Resolved' && (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => void onUpdateStatus(alert.id, 'Resolved')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resolve</span>
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <ReusableModal
        open={Boolean(selectedAlert)}
        onOpenChange={(open) => {
          if (!open) setSelectedAlert(null);
        }}
        title={selectedAlert ? `${selectedAlert.id}: ${selectedAlert.title}` : 'Alert Details'}
        description={
          selectedAlert
            ? `${selectedAlert.datasetName} • ${selectedAlert.category} • ${selectedAlert.detectedAt}`
            : undefined
        }
        maxWidthClass="max-w-lg"
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {selectedAlert && selectedAlert.status === 'Active' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void onUpdateStatus(selectedAlert.id, 'Acknowledged');
                    setSelectedAlert(null);
                  }}
                >
                  Acknowledge
                </Button>
              )}
              {selectedAlert && selectedAlert.status !== 'Resolved' && (
                <Button
                  size="sm"
                  onClick={() => {
                    void onUpdateStatus(selectedAlert.id, 'Resolved');
                    setSelectedAlert(null);
                  }}
                >
                  Resolve Alert
                </Button>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={() => setSelectedAlert(null)}>
              Close
            </Button>
          </div>
        }
      >
        {selectedAlert && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                status={SEVERITY_VARIANT[selectedAlert.severity]}
                label={selectedAlert.severity}
              />
              <StatusBadge
                status={ALERT_STATUS_VARIANT[selectedAlert.status]}
                label={selectedAlert.status}
              />
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] p-3">
              <div className="font-semibold text-[var(--text-secondary)]">Details</div>
              <p className="mt-1 text-[var(--text-primary)]">{selectedAlert.message}</p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] p-3">
              <div className="font-semibold text-[var(--text-secondary)]">
                Recommended Action
              </div>
              <p className="mt-1 text-[var(--text-primary)]">
                {selectedAlert.recommendedAction}
              </p>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
