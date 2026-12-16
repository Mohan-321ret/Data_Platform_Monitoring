import { useState } from 'react';
import { Bell, Check, CheckCircle2, Eye, ShieldAlert } from 'lucide-react';
import {
  DataTable,
  ReusableModal,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  ObservabilitySeverity,
  PipelineAlertItem,
  PipelineAlertStatus,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface PipelineAlertsProps {
  alerts: PipelineAlertItem[];
  onUpdateStatus: (id: string, status: PipelineAlertStatus) => Promise<void>;
}

const SEVERITY_VARIANT: Record<ObservabilitySeverity, StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const ALERT_STATUS_VARIANT: Record<PipelineAlertStatus, StatusVariant> = {
  Active: 'critical',
  Acknowledged: 'warning',
  Resolved: 'healthy',
  'Incident Created': 'info',
};

export function PipelineAlerts({ alerts, onUpdateStatus }: PipelineAlertsProps) {
  const [selectedAlert, setSelectedAlert] = useState<PipelineAlertItem | null>(null);

  const columns: TableColumn<PipelineAlertItem>[] = [
    {
      key: 'id',
      header: 'Alert ID',
      sortable: true,
      sortAccessor: (a) => a.id,
      render: (a) => (
        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
          {a.id}
        </span>
      ),
    },
    {
      key: 'pipelineName',
      header: 'Pipeline',
      sortable: true,
      sortAccessor: (a) => a.pipelineName,
      render: (a) => (
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)]">{a.pipelineName}</div>
          <div className="text-[11px] text-[var(--text-muted)]">{a.alertType}</div>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      sortAccessor: (a) => a.severity,
      render: (a) => (
        <StatusBadge status={SEVERITY_VARIANT[a.severity]} label={a.severity} />
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (a) => (
        <span className="text-xs text-[var(--text-primary)]">{a.description}</span>
      ),
    },
    {
      key: 'detectedTime',
      header: 'Detected Time',
      render: (a) => (
        <span className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">
          {a.detectedTime}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (a) => a.status,
      render: (a) => (
        <div className="space-y-0.5">
          <StatusBadge status={ALERT_STATUS_VARIANT[a.status]} label={a.status} />
          {a.linkedIncidentId && (
            <div className="font-mono text-[10px] text-[var(--text-muted)]">
              {a.linkedIncidentId}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (a) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Button variant="ghost" size="sm" onClick={() => setSelectedAlert(a)}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Details</span>
          </Button>
          {a.status === 'Active' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onUpdateStatus(a.id, 'Acknowledged')}
            >
              <Check className="h-3 w-3" aria-hidden="true" />
              <span>Ack</span>
            </Button>
          )}
          {a.status !== 'Resolved' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onUpdateStatus(a.id, 'Resolved')}
            >
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span>Resolve</span>
            </Button>
          )}
          {a.status !== 'Incident Created' && a.status !== 'Resolved' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void onUpdateStatus(a.id, 'Incident Created')}
            >
              <ShieldAlert className="h-3 w-3 text-[var(--status-error)]" aria-hidden="true" />
              <span>Incident</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <section aria-labelledby="po-alerts-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="po-alerts-heading"
            className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
          >
            <Bell className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Pipeline Alert Management</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Triage execution failures, SLA delays, and throughput degradations across running pipelines.
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={alerts}
        rowKey={(a) => a.id}
        onRowClick={setSelectedAlert}
      />

      <ReusableModal
        open={Boolean(selectedAlert)}
        onOpenChange={(open) => {
          if (!open) setSelectedAlert(null);
        }}
        title={selectedAlert ? `${selectedAlert.id}: ${selectedAlert.pipelineName}` : 'Alert Details'}
        description={
          selectedAlert
            ? `${selectedAlert.alertType} • Detected ${selectedAlert.detectedTime}`
            : undefined
        }
        maxWidthClass="max-w-lg"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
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
                  Resolve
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
            <div className="flex items-center gap-2">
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
              <div className="font-semibold text-[var(--text-secondary)]">Alert Summary</div>
              <p className="mt-1 text-[var(--text-primary)]">{selectedAlert.description}</p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] p-3">
              <div className="font-semibold text-[var(--text-secondary)]">Recommended Action</div>
              <p className="mt-1 text-[var(--text-primary)]">{selectedAlert.recommendedAction}</p>
            </div>
          </div>
        )}
      </ReusableModal>
    </section>
  );
}
