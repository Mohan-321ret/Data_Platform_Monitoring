import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BreadcrumbItem } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center text-sm', className)}>
      <ol className="flex items-center gap-1.5 min-w-0">
        <li className="flex items-center">
          <Link
            to="/dashboard"
            aria-label="Command Center"
            className="flex items-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors rounded p-1"
          >
            <Home className="h-3.5 w-3.5" />
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5 min-w-0">
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              {item.path && !isLast ? (
                <Link
                  to={item.path}
                  className="truncate text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(
                    'truncate whitespace-nowrap',
                    isLast
                      ? 'font-medium text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
