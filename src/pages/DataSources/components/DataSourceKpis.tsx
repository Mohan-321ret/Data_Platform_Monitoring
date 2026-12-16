import {
  AlertCircle,
  CheckCircle2,
  Database,
  Layers,
  Unplug,
} from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Card } from '@/src/components/ui/card';
import type { DataSource } from '@/src/types';

interface DataSourceKpisProps {
  sources: DataSource[];
}

export function DataSourceKpis({ sources }: DataSourceKpisProps) {
  const totalSources = sources.length;
  const activeConnections = sources.filter(
    (s) => s.status === 'Connected' || s.status === 'Imported'
  ).length;
  const disconnectedSources = sources.filter((s) => s.status === 'Disconnected').length;
  const connectionErrors = sources.filter((s) => s.status === 'Error').length;
  const registeredDatasets = sources.reduce((sum, s) => sum + s.datasetCount, 0);

  const cards = [
    {
      id: 'total',
      label: 'Total Data Sources',
      value: String(totalSources).padStart(2, '0'),
      description: 'Configured enterprise connectors',
      icon: Database,
      status: 'info' as const,
      statusLabel: 'Registered',
    },
    {
      id: 'active',
      label: 'Active Connections',
      value: String(activeConnections).padStart(2, '0'),
      description: 'Connected & imported sources',
      icon: CheckCircle2,
      status: 'healthy' as const,
      statusLabel: 'Online',
    },
    {
      id: 'disconnected',
      label: 'Disconnected Sources',
      value: String(disconnectedSources).padStart(2, '0'),
      description: 'Offline or awaiting handshake',
      icon: Unplug,
      status: 'warning' as const,
      statusLabel: 'Offline',
    },
    {
      id: 'errors',
      label: 'Connection Errors',
      value: String(connectionErrors).padStart(2, '0'),
      description: 'Authentication or timeout faults',
      icon: AlertCircle,
      status: connectionErrors > 0 ? ('critical' as const) : ('healthy' as const),
      statusLabel: connectionErrors > 0 ? 'Attention' : 'Clear',
    },
    {
      id: 'datasets',
      label: 'Registered Datasets',
      value: String(registeredDatasets),
      description: 'Tables, endpoints, and files',
      icon: Layers,
      status: 'healthy' as const,
      statusLabel: 'Indexed',
    },
  ];

  return (
    <section aria-label="Data Source KPIs">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.id} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
                  {card.value}
                </span>
                <StatusBadge status={card.status} label={card.statusLabel} />
              </div>

              <p className="mt-2 text-xs text-[var(--text-muted)]">{card.description}</p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
