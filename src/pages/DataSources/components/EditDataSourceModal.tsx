import { useEffect, useState } from 'react';
import { Button } from '@/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { Input } from '@/src/components/ui/input';
import { dataSourceService } from '@/src/services/dataSourceService';
import type { ConnectionStatus, DataSource, RestAuthType } from '@/src/types';

interface EditDataSourceModalProps {
  source: DataSource | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSourceUpdated: (updated: DataSource) => void;
}

export function EditDataSourceModal({
  source,
  open,
  onOpenChange,
  onSourceUpdated,
}: EditDataSourceModalProps) {
  const [name, setName] = useState('');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('');
  const [database, setDatabase] = useState('');
  const [schema, setSchema] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [authType, setAuthType] = useState<RestAuthType>('API Key');
  const [status, setStatus] = useState<ConnectionStatus>('Connected');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (source) {
      setName(source.name);
      setHost(source.host ?? '');
      setPort(source.port ? String(source.port) : '');
      setDatabase(source.database ?? '');
      setSchema(source.schema ?? '');
      setEndpoint(source.endpoint ?? '');
      setAuthType(source.authType ?? 'API Key');
      setStatus(source.status);
      setError(null);
    }
  }, [source]);

  if (!source) return null;

  const isDb = source.type === 'PostgreSQL' || source.type === 'MySQL';
  const isRest = source.type === 'REST API';

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Source name is required.');
      return;
    }
    if (isDb && !host.trim()) {
      setError('Host is required for database connections.');
      return;
    }
    if (isRest && !endpoint.trim()) {
      setError('Endpoint is required for REST API connections.');
      return;
    }

    setSaving(true);
    try {
      const patch: Partial<DataSource> = {
        name: name.trim(),
        status,
      };
      if (isDb) {
        patch.host = host.trim();
        patch.port = Number(port) || source.port;
        patch.database = database.trim();
        patch.schema = schema.trim();
      }
      if (isRest) {
        patch.endpoint = endpoint.trim();
        patch.authType = authType;
      }

      const result = await dataSourceService.updateDataSource(source.id, patch);
      onSourceUpdated(result.source);
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Data Source Configuration</DialogTitle>
          <DialogDescription>
            Update connection parameters for {source.name} ({source.type}).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="edit-ds-name" className="text-xs font-medium text-[var(--text-secondary)]">
              Source Name
            </label>
            <Input
              id="edit-ds-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {isDb && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="edit-ds-host" className="text-xs font-medium text-[var(--text-secondary)]">
                  Host
                </label>
                <Input
                  id="edit-ds-host"
                  value={host}
                  onChange={(e) => setHost(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="edit-ds-port" className="text-xs font-medium text-[var(--text-secondary)]">
                  Port
                </label>
                <Input
                  id="edit-ds-port"
                  type="number"
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="edit-ds-db" className="text-xs font-medium text-[var(--text-secondary)]">
                  Database
                </label>
                <Input
                  id="edit-ds-db"
                  value={database}
                  onChange={(e) => setDatabase(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="edit-ds-schema" className="text-xs font-medium text-[var(--text-secondary)]">
                  Schema
                </label>
                <Input
                  id="edit-ds-schema"
                  value={schema}
                  onChange={(e) => setSchema(e.target.value)}
                />
              </div>
            </div>
          )}

          {isRest && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="edit-ds-endpoint" className="text-xs font-medium text-[var(--text-secondary)]">
                  Endpoint
                </label>
                <Input
                  id="edit-ds-endpoint"
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="edit-ds-auth" className="text-xs font-medium text-[var(--text-secondary)]">
                  Authentication Type
                </label>
                <select
                  id="edit-ds-auth"
                  value={authType}
                  onChange={(e) => setAuthType(e.target.value as RestAuthType)}
                  className="flex h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-sm text-[var(--text-primary)]"
                >
                  <option value="None">None</option>
                  <option value="API Key">API Key</option>
                  <option value="Bearer Token">Bearer Token</option>
                  <option value="Basic Auth">Basic Auth</option>
                </select>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="edit-ds-status" className="text-xs font-medium text-[var(--text-secondary)]">
              Connection State
            </label>
            <select
              id="edit-ds-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ConnectionStatus)}
              className="flex h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-sm text-[var(--text-primary)]"
            >
              <option value="Connected">Connected</option>
              <option value="Imported">Imported</option>
              <option value="Disconnected">Disconnected</option>
              <option value="Error">Error</option>
              <option value="Paused">Paused</option>
            </select>
          </div>

          {error && <p className="text-xs text-[var(--status-error)]">{error}</p>}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Configuration'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
