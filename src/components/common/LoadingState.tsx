import { Skeleton } from '@/src/components/ui/skeleton';
import { cn } from '@/src/utils/cn';

interface LoadingStateProps {
  variant?: 'card' | 'table' | 'page';
  rows?: number;
  className?: string;
}

export function LoadingState({
  variant = 'card',
  rows = 4,
  className,
}: LoadingStateProps) {
  if (variant === 'table') {
    return (
      <div
        className={cn(
          'rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3',
          className
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-4 py-1.5">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-14" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'page') {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3',
        className
      )}
    >
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  );
}
