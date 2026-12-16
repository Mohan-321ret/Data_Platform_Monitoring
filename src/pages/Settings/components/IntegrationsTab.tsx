import { useState } from 'react';
import { CheckCircle2, Plug, Settings2, Wifi } from 'lucide-react';
import { ReusableModal, StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type { IntegrationConnectorConfig, PlatformEnvironment } from '@/src/types';

interface IntegrationsTabProps {
  integrations: IntegrationConnectorConfig[];
  onUpdateIntegration: (
    id: string,
    patch: Partial<IntegrationConnectorConfig>
  ) => Promise<void>;
  onTestConnection: (id: string) => Promise<{ success: boolean; message: string }>;
}

export function IntegrationsTab({
  integrations,
  onUpdateIntegration,
  onTestConnection,
}: IntegrationsTabProps) {
  const [configuring, setConfiguring] =
    useState<IntegrationConnectorConfig | null>(null);
  const [endpointUrl, setEndpointUrl] = useState('');
  const [syncInterval, setSyncInterval] = useState('5');
  const [environment, setEnvironment] =
    useState<PlatformEnvironment>('Production');
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testFeedback, setTestFeedback] = useState<
    Record<string, { success: boolean; message: string }>
  >({});

  const openConfigure = (item: IntegrationConnectorConfig) => {
    setConfiguring(item);
    setEndpointUrl(item.endpointUrl);
    setSyncInterval(String(item.syncIntervalMinutes));
    setEnvironment(item.environment);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configuring) return;
    await onUpdateIntegration(configuring.id, {
      endpointUrl: endpointUrl.trim(),
      syncIntervalMinutes: Math.max(1, Number(syncInterval) || 5),
      environment,
    });
    setConfiguring(null);
  };

  const handleTest = async (id: string) => {
    setTestingId(id);
    try {
      const res = await onTestConnection(id);
      setTestFeedback((prev) => ({ ...prev, [id]: res }));
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <Plug className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Platform Integrations (Simulated Connectors)</span>
        </h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Configure external telemetry endpoints and simulate connectivity probes. No credentials or live network requests leave the browser.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {integrations.map((item) => {
          const feedback = testFeedback[item.id];
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {item.category}
                    </div>
                  </div>
                  <StatusBadge
                    status={
                      item.status === 'Connected'
                        ? 'healthy'
                        : item.status === 'Configured'
                        ? 'info'
                        : 'warning'
                    }
                    label={item.status}
                  />
                </div>

                <p className="text-[var(--text-secondary)]">{item.description}</p>

                <div className="space-y-1 border-t border-[var(--border-subtle)] pt-2 font-mono text-[11px] text-[var(--text-muted)]">
                  <div className="truncate" title={item.endpointUrl}>
                    Endpoint: {item.endpointUrl}
                  </div>
                  <div>
                    Last Sync: {item.lastSynchronization} · {item.environment}
                  </div>
                </div>

                {feedback && (
                  <div
                    className={`rounded border px-2.5 py-1.5 text-[11px] ${
                      feedback.success
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                    }`}
                  >
                    {feedback.message}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openConfigure(item)}
                >
                  <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Configure</span>
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  disabled={testingId === item.id}
                  onClick={() => void handleTest(item.id)}
                >
                  {testingId === item.id ? (
                    <Wifi className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {testingId === item.id ? 'Testing...' : 'Test Connection'}
                  </span>
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <ReusableModal
        open={Boolean(configuring)}
        onOpenChange={(open) => {
          if (!open) setConfiguring(null);
        }}
        title={configuring ? `Configure ${configuring.name}` : 'Configure Integration'}
        description="Simulated endpoint configuration. No real service connections or secret tokens are transmitted."
      >
        <form onSubmit={(e) => void handleSaveConfig(e)} className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">
              Simulated Endpoint URL
            </span>
            <Input
              required
              value={endpointUrl}
              onChange={(e) => setEndpointUrl(e.target.value)}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">
                Sync Interval (min)
              </span>
              <Input
                type="number"
                min={1}
                value={syncInterval}
                onChange={(e) => setSyncInterval(e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">
                Environment
              </span>
              <select
                value={environment}
                onChange={(e) =>
                  setEnvironment(e.target.value as PlatformEnvironment)
                }
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
              >
                <option value="Production">Production</option>
                <option value="Staging">Staging</option>
                <option value="Development">Development</option>
              </select>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfiguring(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Configuration</Button>
          </div>
        </form>
      </ReusableModal>
    </div>
  );
}
