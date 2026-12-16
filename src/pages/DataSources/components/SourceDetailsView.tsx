import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Loader2,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import { DataTable, PageHeader, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import { dataSourceService } from '@/src/services/dataSourceService';
import type {
  ConnectionHistoryEntry,
  ConnectionStatus,
  ConnectionTestResult,
  DataSource,
  DatasetRecord,
  SourceActivityItem,
  StatusVariant,
  TableColumn,
} from '@/src/types';

interface SourceDetailsViewProps {
  source: DataSource;
  datasets: DatasetRecord[];
  history: ConnectionHistoryEntry[];
  activities: SourceActivityItem[];
  onBack: () => void;
  onEdit: (source: DataSource) => void;
  onInspectDataset: (dataset: DatasetRecord) => void;
  onRefreshData: () => void;
}

const STATUS_VARIANT: Record<ConnectionStatus, StatusVariant> = {
  Connected: 'healthy',
  Imported: 'info',
  Disconnected: 'warning',
  Error: 'critical',
  Paused: 'neutral',
};

const QUALITY_VARIANT: Record<DatasetRecord['qualityStatus'], StatusVariant> = {
  Healthy: 'healthy',
  Warning: 'warning',
  Critical: 'critical',
};

const HISTORY_VARIANT: Record<ConnectionHistoryEntry['status'], StatusVariant> = {
  Success: 'healthy',
  Warning: 'warning',
  Error: 'critical',
};

export function SourceDetailsView({
  source,
  datasets,
  history,
  activities,
  onBack,
  onEdit,
  onInspectDataset,
  onRefreshData,
}: SourceDetailsViewProps) {
  const [testing, setTesting] = useState(false);
  const [lastTest, setLastTest] = useState<ConnectionTestResult | null>(null);

  const sourceDatasets = datasets.filter((d) => d.sourceId === source.id);
  const sourceHistory = history.filter((h) => h.sourceId === source.id);
  const sourceActivities = activities.filter((a) => a.sourceId === source.id);

  const locationDisplay =
    source.type === 'REST API'
      ? source.endpoint || source.baseUrl || '—'
      : source.type === 'CSV' || source.type === 'Excel'
      ? source.fileName || '—'
      : source.host
      ? `${source.host}:${source.port ?? 5432}`
      : '—';

  const handleTestNow = async () => {
    setTesting(true);
    try {
      const result = await dataSourceService.testConnection({
        id: source.id,
        name: source.name,
        type: source.type,
        host: source.host,
        port: source.port,
        database: source.database,
        baseUrl: source.baseUrl,
        endpoint: source.endpoint,
        fileName: source.fileName,
      });
      setLastTest(result);
      onRefreshData();
    } finally {
      setTesting(false);
    }
  };

  const datasetColumns: TableColumn<DatasetRecord>[] = [
    {
      key: 'name',
      header: 'Dataset Name',
      render: (row) => (
        <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
          {row.name}
        </span>
      ),
    },
    {
      key: 'schema',
      header: 'Schema',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {row.schema}
        </span>
      ),
    },
    {
      key: 'recordCount',
      header: 'Record Count',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-primary)]">
          {row.recordCount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'lastUpdated',
      header: 'Last Updated',
      render: (row) => (
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {row.lastUpdated}
        </span>
      ),
    },
    {
      key: 'qualityStatus',
      header: 'Quality Status',
      render: (row) => (
        <StatusBadge
          status={QUALITY_VARIANT[row.qualityStatus]}
          label={row.qualityStatus}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={source.name}
        description={`${source.type} connector · ${locationDisplay}`}
        icon={Database}
        meta={`Created ${source.createdAt}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={onBack}>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Catalog</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => onEdit(source)}>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Configuration</span>
            </Button>
            <Button size="sm" onClick={handleTestNow} disabled={testing}>
              {testing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Testing...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Test Connection</span>
                </>
              )}
            </Button>
          </div>
        }
      />

      {lastTest && (
        <div
          className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs ${
            lastTest.success
              ? 'border-[var(--status-success)]/40 bg-[var(--status-success-soft)] text-[var(--status-success)]'
              : 'border-[var(--status-error)]/40 bg-[var(--status-error-soft)] text-[var(--status-error)]'
          }`}
        >
          {lastTest.success ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <div className="space-y-0.5 text-[var(--text-primary)]">
            <div className="font-semibold">
              {lastTest.success ? 'Simulated Connection Verified' : 'Simulated Connection Failed'} ({lastTest.latencyMs} ms)
            </div>
            <div className="text-[var(--text-secondary)]">{lastTest.message}</div>
          </div>
        </div>
      )}

      {/* Source Information + Connection Health */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Source Information</CardTitle>
            <CardDescription>Registered connection metadata and synchronization status</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Source Name</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{source.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Source Type</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{source.type}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Host / Endpoint / File</dt>
                <dd className="mt-0.5 font-mono text-xs text-[var(--text-primary)] break-all">
                  {locationDisplay}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Connection Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={STATUS_VARIANT[source.status]} label={source.status} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Created Date</dt>
                <dd className="mt-0.5 font-mono text-xs tabular-nums text-[var(--text-primary)]">
                  {source.createdAt}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Last Synchronized</dt>
                <dd className="mt-0.5 font-mono text-xs tabular-nums text-[var(--text-primary)]">
                  {source.lastSyncedAt}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Connection Health</CardTitle>
            <CardDescription>Recent probe outcomes and diagnostic error context</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div className="text-xs text-[var(--text-secondary)]">
                Current State:{' '}
                <strong className="text-[var(--text-primary)]">{source.status}</strong>
              </div>
              <div className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                Last probe: {sourceHistory[0]?.timestamp ?? source.lastSyncedAt}
              </div>
            </div>

            {source.lastError && (source.status === 'Disconnected' || source.status === 'Error') && (
              <div className="flex items-start gap-2 rounded-md border border-[var(--status-error)]/30 bg-[var(--status-error-soft)] px-3 py-2.5 text-xs text-[var(--status-error)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{source.lastError}</span>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Recent Connection Checks
              </div>
              {sourceHistory.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  No recent connection probes logged for this source yet. Click &ldquo;Test Connection&rdquo; above to run a simulated probe.
                </p>
              ) : (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {sourceHistory.slice(0, 4).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-2 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium text-[var(--text-primary)]">
                          {entry.attemptLabel}
                        </div>
                        <div className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                          {entry.timestamp} · {entry.durationMs} ms
                        </div>
                      </div>
                      <StatusBadge
                        status={HISTORY_VARIANT[entry.status]}
                        label={entry.status}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Associated Datasets */}
      <Card>
        <CardHeader>
          <CardTitle>Associated Datasets ({sourceDatasets.length})</CardTitle>
          <CardDescription>
            Tables, endpoints, or file schemas cataloged under {source.name}. Click a row to preview sample records.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={datasetColumns}
            data={sourceDatasets}
            rowKey={(row) => row.id}
            onRowClick={onInspectDataset}
            emptyTitle="No sample datasets indexed"
            emptyDescription="Dataset schemas for this source will appear here once metadata sync runs."
          />
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Recent Activity</span>
          </CardTitle>
          <CardDescription>Audit events recorded for {source.name}</CardDescription>
        </CardHeader>
        <CardContent>
          {sourceActivities.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              No session activity logged for this source yet.
            </p>
          ) : (
            <ol className="divide-y divide-[var(--border-subtle)]">
              {sourceActivities.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-1 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {item.action}
                    </span>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>
                  <div className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    {item.actor} · {item.timestamp}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
