import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  FileWarning,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import type {
  IncidentSummary,
  PlatformActivityEvent,
  StatusVariant,
} from '@/src/types';

interface IncidentsAndActivitySectionProps {
  incidents: IncidentSummary[];
  activities: PlatformActivityEvent[];
}

const SEVERITY_VARIANT: Record<IncidentSummary['severity'], StatusVariant> = {
  Critical: 'critical',
  High: 'warning',
  Medium: 'info',
  Low: 'neutral',
};

const INCIDENT_STATUS_VARIANT: Record<IncidentSummary['status'], StatusVariant> = {
  Investigating: 'warning',
  Open: 'critical',
  'Recovery Pending': 'info',
  Resolved: 'healthy',
};

const ACTIVITY_ICON_MAP: Record<
  PlatformActivityEvent['type'],
  { icon: typeof CheckCircle2; colorClass: string }
> = {
  pipeline_completed: {
    icon: CheckCircle2,
    colorClass: 'text-[var(--status-success)]',
  },
  schema_drift: {
    icon: FileWarning,
    colorClass: 'text-[var(--status-warning)]',
  },
  resource_anomaly: {
    icon: Cpu,
    colorClass: 'text-[var(--status-error)]',
  },
  recovery_approved: {
    icon: RefreshCw,
    colorClass: 'text-[var(--accent-primary)]',
  },
  quality_completed: {
    icon: ShieldCheck,
    colorClass: 'text-[var(--status-success)]',
  },
};

export function IncidentsAndActivitySection({
  incidents,
  activities,
}: IncidentsAndActivitySectionProps) {
  const navigate = useNavigate();

  return (
    <section aria-label="Incidents and Recent Platform Activity">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Section G: Incidents & Alerts */}
        <Card className="lg:col-span-6">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle
                    className="h-4 w-4 text-[var(--status-warning)]"
                    aria-hidden="true"
                  />
                  <span>Incidents & Alerts</span>
                </CardTitle>
                <CardDescription>
                  Active reliability incidents requiring triage or automated remediation
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/incidents')}
              >
                <span>View All Incidents</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-[var(--border-subtle)]">
            {incidents.map((incident) => (
              <button
                key={incident.id}
                type="button"
                onClick={() => navigate('/incidents')}
                className="flex w-full flex-col gap-2 py-3.5 text-left transition-colors hover:bg-[var(--bg-hover)]/50 px-2 -mx-2 rounded-md cursor-pointer first:pt-2 last:pb-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
                      {incident.id}
                    </span>
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {incident.title}
                    </span>
                  </div>
                  <StatusBadge
                    status={SEVERITY_VARIANT[incident.severity]}
                    label={`${incident.severity} severity`}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-secondary)]">
                    Component:{' '}
                    <span className="font-medium text-[var(--text-primary)]">
                      {incident.affectedComponent}
                    </span>
                  </span>
                  <div className="flex items-center gap-2.5">
                    <StatusBadge
                      status={INCIDENT_STATUS_VARIANT[incident.status]}
                      label={incident.status}
                    />
                    <span className="font-mono tabular-nums text-[var(--text-muted)]">
                      {incident.timestamp}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Section H: Recent Platform Activity */}
        <Card className="lg:col-span-6">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock
                    className="h-4 w-4 text-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                  <span>Recent Platform Activity</span>
                </CardTitle>
                <CardDescription>
                  Chronological event stream across pipelines, governance, and recovery
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/audit-logs')}
              >
                <span>Audit Logs</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ol className="divide-y divide-[var(--border-subtle)]">
              {activities.map((event) => {
                const { icon: EventIcon, colorClass } = ACTIVITY_ICON_MAP[event.type];
                return (
                  <li key={event.id} className="flex items-start gap-3 py-3 first:pt-1 last:pb-1">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]">
                      <EventIcon
                        className={`h-3.5 w-3.5 ${colorClass}`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                        {event.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                        <span className="font-mono tabular-nums">{event.timestamp}</span>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => navigate(event.modulePath)}
                          className="font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                        >
                          {event.moduleLabel}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
