import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  Info,
  Trash2,
  X,
} from 'lucide-react';
import { EmptyState } from '@/src/components/common/EmptyState';
import { Button } from '@/src/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/src/components/ui/dropdown-menu';
import { useNotifications } from '@/src/hooks/useNotifications';
import type { NotificationItem, NotificationSeverity } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { formatRelativeTime } from '@/src/utils/formatters';

const SEVERITY_ICON: Record<
  NotificationSeverity,
  { icon: typeof Info; colorClass: string }
> = {
  info: { icon: Info, colorClass: 'text-[var(--status-info)]' },
  success: { icon: CheckCircle2, colorClass: 'text-[var(--status-success)]' },
  warning: { icon: AlertTriangle, colorClass: 'text-[var(--status-warning)]' },
  critical: { icon: AlertCircle, colorClass: 'text-[var(--status-error)]' },
};

export function NotificationPanel() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    dismissNotification,
    clearAllNotifications,
  } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [open, setOpen] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(notifications.map((n) => n.category))).sort(),
    [notifications]
  );

  const visibleNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (filter === 'unread' && item.read) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [notifications, filter, categoryFilter]);

  const handleNotificationClick = async (item: NotificationItem) => {
    if (!item.read) {
      await markAsRead(item.id);
    }
    if (item.targetPath) {
      setOpen(false);
      navigate(item.targetPath);
    }
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Notifications (${unreadCount} unread)`}
          className="relative"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-1 font-mono text-[10px] font-semibold tabular-nums text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-[380px] max-w-[calc(100vw-2rem)] p-0"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              Notifications
            </span>
            <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
              {unreadCount} unread
            </span>
          </div>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void markAllAsRead()}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark all read</span>
              </button>
            )}
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={clearAllNotifications}
                className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                title="Clear all notifications"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Segmented Tabs + Category Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 px-3 py-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                filter === 'all'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                filter === 'unread'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <select
            aria-label="Filter notifications by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-7 max-w-[160px] rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] text-[var(--text-primary)]"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Notification List */}
        <div className="max-h-[360px] overflow-y-auto divide-y divide-[var(--border-subtle)]">
          {visibleNotifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications"
              description={
                filter === 'unread'
                  ? 'All platform alerts have been acknowledged.'
                  : 'No simulated alerts currently queued.'
              }
              className="py-8"
            />
          ) : (
            visibleNotifications.map((item) => {
              const { icon: SeverityIcon, colorClass } = SEVERITY_ICON[item.severity];
              return (
                <div
                  key={item.id}
                  className={cn(
                    'group relative flex items-start gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-hover)]/70',
                    !item.read && 'bg-[var(--accent-soft)]/35'
                  )}
                >
                  <SeverityIcon
                    className={cn('mt-0.5 h-4 w-4 shrink-0', colorClass)}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={() => void handleNotificationClick(item)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2 pr-4">
                      <p
                        className={cn(
                          'text-xs leading-snug',
                          item.read
                            ? 'font-medium text-[var(--text-secondary)]'
                            : 'font-semibold text-[var(--text-primary)]'
                        )}
                      >
                        {item.title}
                      </p>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.message}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatRelativeTime(item.timestamp)}
                      </span>
                      {!item.read && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[var(--accent-primary)]">
                            Unread
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => dismissNotification(item.id)}
                    aria-label={`Dismiss ${item.title}`}
                    className="absolute right-2.5 top-2.5 rounded p-1 text-[var(--text-muted)] opacity-0 transition-opacity hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
