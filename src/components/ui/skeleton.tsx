import * as React from 'react';
import { cn } from '@/src/utils/cn';

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-[var(--bg-surface-elevated)]',
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
