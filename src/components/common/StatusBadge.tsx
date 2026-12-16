import { AlertCircle, AlertTriangle, CheckCircle2, Info, MinusCircle } from 'lucide-react';
import type { StatusVariant } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface StatusBadgeProps {
  status: StatusVariant;
  label: string;
  className?: string;
}

const STATUS_CONFIG: Record<
  StatusVariant,
  {
    icon: typeof CheckCircle2;
    colorClass: string;
  }
> = {
  healthy: {
    icon: CheckCircle2,
    colorClass: 'text-[var(--status-success)] bg-[var(--status-success-soft)]',
  },
  warning: {
    icon: AlertTriangle,
    colorClass: 'text-[var(--status-warning)] bg-[var(--status-warning-soft)]',
  },
  critical: {
    icon: AlertCircle,
    colorClass: 'text-[var(--status-error)] bg-[var(--status-error-soft)]',
  },
  info: {
    icon: Info,
    colorClass: 'text-[var(--status-info)] bg-[var(--status-info-soft)]',
  },
  neutral: {
    icon: MinusCircle,
    colorClass: 'text-[var(--text-secondary)] bg-[var(--bg-surface-elevated)]',
  },
};

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const { icon: Icon, colorClass } = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0',
        colorClass,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
