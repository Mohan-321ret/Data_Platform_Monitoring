import type { ReactNode } from 'react';
import { Layers } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { EmptyState } from './EmptyState';
import { PageHeader } from './PageHeader';
import { StatusBadge } from './StatusBadge';
import type { NavItem } from '@/src/types';

interface ModulePlaceholderProps {
  module: NavItem;
  extraContent?: ReactNode;
}

export function ModulePlaceholder({ module, extraContent }: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={module.label}
        description={module.description}
        icon={module.icon}
        meta={`Target: ${module.plannedPhase}`}
        actions={
          <div className="flex items-center gap-2.5">
            <StatusBadge status="info" label="Phase 1 Shell" />
            <Button
              variant="outline"
              size="sm"
              disabled
              title={`Module actions will be activated in ${module.plannedPhase}`}
            >
              Configure Module
            </Button>
          </div>
        }
      />

      {extraContent}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <EmptyState
            icon={module.icon}
            title={`${module.label} workspace ready`}
            description={`The route shell, navigation hierarchy, and layout frame for ${module.label} are active. Interactive telemetry, visualizations, and backend bindings will be delivered in ${module.plannedPhase}.`}
            action={
              <Button variant="secondary" size="sm" disabled>
                Awaiting {module.plannedPhase} Integration
              </Button>
            }
          />
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Planned Module Scope</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 text-xs">
              <span className="text-[var(--text-secondary)]">Route Path</span>
              <code className="font-mono text-[var(--text-primary)]">{module.path}</code>
            </div>
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 text-xs">
              <span className="text-[var(--text-secondary)]">Delivery Milestone</span>
              <span className="font-medium text-[var(--text-primary)]">{module.plannedPhase}</span>
            </div>
            <div className="space-y-2 pt-1">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Scheduled Capabilities
              </p>
              <ul className="space-y-2">
                {module.capabilities.map((capability) => (
                  <li
                    key={capability}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                    <span>{capability}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
