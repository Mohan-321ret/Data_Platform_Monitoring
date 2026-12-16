import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import {
  ArrowRightCircle,
  Award,
  CheckCircle2,
  Database,
  Download,
  Layers,
  ShieldCheck,
  Wand2,
} from 'lucide-react';
import type { PipelineNodeConfig, PipelineNodeKind } from '@/src/types';
import { cn } from '@/src/utils/cn';

export type PipelineFlowNode = Node<PipelineNodeConfig, 'pipelineNode'>;

const KIND_META: Record<
  PipelineNodeKind,
  {
    badge: string;
    icon: typeof Database;
    iconClass: string;
    borderClass: string;
  }
> = {
  source: {
    badge: 'Source',
    icon: Database,
    iconClass: 'text-[var(--accent-primary)] bg-[var(--accent-soft)]',
    borderClass: 'border-[var(--border-strong)]',
  },
  ingestion: {
    badge: 'Ingestion',
    icon: Download,
    iconClass: 'text-sky-500 bg-sky-500/12',
    borderClass: 'border-[var(--border-strong)]',
  },
  bronze: {
    badge: 'Bronze Storage',
    icon: Layers,
    iconClass: 'text-amber-500 bg-amber-500/12',
    borderClass: 'border-amber-500/45',
  },
  transformation: {
    badge: 'Transformation',
    icon: Wand2,
    iconClass: 'text-violet-500 bg-violet-500/12',
    borderClass: 'border-[var(--border-strong)]',
  },
  silver: {
    badge: 'Silver Storage',
    icon: ShieldCheck,
    iconClass: 'text-slate-400 bg-slate-500/15',
    borderClass: 'border-slate-400/50',
  },
  validation: {
    badge: 'Validation',
    icon: CheckCircle2,
    iconClass: 'text-[var(--status-success)] bg-[var(--status-success-soft)]',
    borderClass: 'border-[var(--status-success)]/45',
  },
  gold: {
    badge: 'Gold Storage',
    icon: Award,
    iconClass: 'text-yellow-500 bg-yellow-500/12',
    borderClass: 'border-yellow-500/50',
  },
  destination: {
    badge: 'Destination',
    icon: ArrowRightCircle,
    iconClass: 'text-[var(--accent-primary)] bg-[var(--accent-soft)]',
    borderClass: 'border-[var(--border-strong)]',
  },
};

export function PipelineNode({ data, selected }: NodeProps<PipelineFlowNode>) {
  const meta = KIND_META[data.nodeKind] ?? KIND_META.transformation;
  const Icon = meta.icon;

  return (
    <div
      className={cn(
        'min-w-[200px] max-w-[230px] rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-sm transition-colors',
        selected
          ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/30'
          : meta.borderClass
      )}
    >
      {data.nodeKind !== 'source' && (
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
            meta.iconClass
          )}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-semibold tracking-wide text-[var(--text-muted)]">
            {meta.badge}
          </div>
          <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
            {data.label}
          </div>
          {data.subtitle && (
            <div className="truncate font-mono text-[10px] text-[var(--text-secondary)]">
              {data.subtitle}
            </div>
          )}
        </div>
      </div>

      {data.nodeKind !== 'destination' && (
        <Handle
          type="source"
          position={Position.Right}
          className="!h-2.5 !w-2.5 !border-2 !border-[var(--bg-surface)] !bg-[var(--accent-primary)]"
        />
      )}
    </div>
  );
}
