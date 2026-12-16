import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import {
  Award,
  BarChart2,
  Database,
  Layers,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import type {
  LineageFlowNodeData,
  LineageHealthStatus,
  LineageNodeCategory,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

export type LineageFlowNode = Node<LineageFlowNodeData, 'lineageNode'>;

const CATEGORY_STYLE: Record<
  LineageNodeCategory,
  {
    icon: typeof Database;
    iconBg: string;
    accentBorder: string;
    pillLabel: string;
  }
> = {
  source: {
    icon: Database,
    iconBg: 'bg-[var(--accent-soft)] text-[var(--accent-primary)]',
    accentBorder: 'border-[var(--accent-primary)]/45',
    pillLabel: 'Source',
  },
  pipeline: {
    icon: Workflow,
    iconBg: 'bg-violet-500/15 text-violet-400',
    accentBorder: 'border-violet-500/40',
    pillLabel: 'Pipeline',
  },
  bronze: {
    icon: Layers,
    iconBg: 'bg-amber-500/15 text-amber-400',
    accentBorder: 'border-amber-500/45',
    pillLabel: 'Bronze',
  },
  silver: {
    icon: ShieldCheck,
    iconBg: 'bg-sky-500/15 text-sky-400',
    accentBorder: 'border-sky-500/45',
    pillLabel: 'Silver',
  },
  gold: {
    icon: Award,
    iconBg: 'bg-yellow-500/15 text-yellow-400',
    accentBorder: 'border-yellow-500/50',
    pillLabel: 'Gold',
  },
  consumer: {
    icon: BarChart2,
    iconBg: 'bg-emerald-500/15 text-emerald-400',
    accentBorder: 'border-emerald-500/45',
    pillLabel: 'Consumer',
  },
};

const STATUS_INDICATOR: Record<
  LineageHealthStatus,
  { dotClass: string; textClass: string }
> = {
  Healthy: {
    dotClass: 'bg-[var(--status-success)]',
    textClass: 'text-[var(--status-success)]',
  },
  Warning: {
    dotClass: 'bg-[var(--status-warning)]',
    textClass: 'text-[var(--status-warning)]',
  },
  Critical: {
    dotClass: 'bg-[var(--status-error)]',
    textClass: 'text-[var(--status-error)]',
  },
};

export function LineageNode({ data, selected }: NodeProps<LineageFlowNode>) {
  const catStyle = CATEGORY_STYLE[data.category];
  const statusStyle = STATUS_INDICATOR[data.status];
  const Icon = catStyle.icon;

  const impactBorder =
    data.impactHighlight === 'Critical'
      ? 'border-[var(--status-error)] ring-2 ring-[var(--status-error)]/30'
      : data.impactHighlight === 'Warning'
      ? 'border-[var(--status-warning)] ring-2 ring-[var(--status-warning)]/25'
      : data.impactHighlight === 'Healthy'
      ? 'border-[var(--status-success)]'
      : '';

  return (
    <div
      className={cn(
        'w-[224px] rounded-lg border bg-[var(--bg-surface)] px-3 py-2.5 shadow-sm transition-all',
        selected
          ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/35'
          : impactBorder || (data.highlighted ? 'border-[var(--accent-primary)]' : catStyle.accentBorder),
        data.dimmed && 'opacity-30'
      )}
    >
      {data.category !== 'source' && (
        <Handle
          type="target"
          position={Position.Left}
          className="!h-2.5 !w-2.5 !border-2 !border-[var(--bg-surface)] !bg-[var(--accent-primary)]"
        />
      )}

      <div className="flex items-start gap-2.5">
        <div
          className={cn(
            'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md',
            catStyle.iconBg
          )}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {data.layerLabel}
            </span>
            <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium', statusStyle.textClass)}>
              <span className={cn('h-1.5 w-1.5 rounded-full', statusStyle.dotClass)} aria-hidden="true" />
              <span>{data.status}</span>
            </span>
          </div>

          <div
            className="mt-0.5 truncate text-xs font-semibold text-[var(--text-primary)]"
            title={data.label}
          >
            {data.label}
          </div>

          <div className="mt-0.5 truncate font-mono text-[10px] text-[var(--text-secondary)]">
            {data.subtitle}
          </div>
        </div>
      </div>

      {data.category !== 'consumer' && (
        <Handle
          type="source"
          position={Position.Right}
          className="!h-2.5 !w-2.5 !border-2 !border-[var(--bg-surface)] !bg-[var(--accent-primary)]"
        />
      )}
    </div>
  );
}
