import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Compass,
  Database,
  FileBarChart2,
  History,
  Layers,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Workflow,
  Wrench,
} from 'lucide-react';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { SearchInput } from '@/src/components/common/SearchInput';
import { StatusBadge } from '@/src/components/common/StatusBadge';
import { Button } from '@/src/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/src/components/ui/tooltip';
import { useKeyboardShortcut } from '@/src/hooks/useKeyboardShortcut';
import { useSidebar } from '@/src/hooks/useSidebar';
import { useTheme } from '@/src/hooks/useTheme';
import { getNavItemByPath, getSectionById } from '@/src/mock-data/navigation';
import { searchService, type GlobalSearchGroup } from '@/src/services/searchService';
import type { BreadcrumbItem, GlobalSearchCategory } from '@/src/types';
import { NotificationPanel } from './NotificationPanel';
import { UserProfileDropdown } from './UserProfileDropdown';

const CATEGORY_ICONS: Record<GlobalSearchCategory, typeof Database> = {
  'Data Sources': Database,
  Datasets: Layers,
  Pipelines: Workflow,
  'Quality Rules': ShieldCheck,
  Incidents: AlertTriangle,
  'Recovery Actions': Wrench,
  Predictions: Brain,
  Reports: FileBarChart2,
  'Audit Logs': History,
  Navigation: Compass,
};

export function TopNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toggleMobileSidebar } = useSidebar();
  const { theme, toggleTheme } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchGroups, setSearchGroups] = useState<GlobalSearchGroup[]>([]);
  const [searching, setSearching] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeNav = useMemo(
    () => getNavItemByPath(location.pathname),
    [location.pathname]
  );

  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    if (!activeNav) {
      return [{ label: 'Command Center', path: '/dashboard' }];
    }
    const section = getSectionById(activeNav.section);
    const items: BreadcrumbItem[] = [];
    if (section) {
      items.push({
        label: section.label.charAt(0) + section.label.slice(1).toLowerCase(),
      });
    }
    items.push({ label: activeNav.label, path: activeNav.path });
    return items;
  }, [activeNav]);

  useEffect(() => {
    if (!searchFocused) return;
    let cancelled = false;
    setSearching(true);
    const handle = window.setTimeout(() => {
      void searchService.searchPlatform(searchQuery).then((groups) => {
        if (!cancelled) {
          setSearchGroups(groups);
          setSearching(false);
        }
      });
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [searchQuery, searchFocused]);

  const focusGlobalSearch = useCallback(() => {
    searchInputRef.current?.focus();
    setSearchFocused(true);
  }, []);

  useKeyboardShortcut('k', focusGlobalSearch, { metaOrCtrl: true });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectRoute = (path: string) => {
    navigate(path);
    setSearchFocused(false);
    setSearchQuery('');
    searchInputRef.current?.blur();
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setSearchFocused(false);
      searchInputRef.current?.blur();
    } else if (event.key === 'Enter') {
      const firstMatch = searchGroups[0]?.items[0];
      if (firstMatch) {
        handleSelectRoute(firstMatch.path);
      }
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6">
      {/* Left: Mobile Drawer Trigger + Breadcrumbs */}
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </Button>
        <Breadcrumbs items={breadcrumbs} className="min-w-0" />
      </div>

      {/* Center / Right: Global Platform Search + Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div
          ref={searchContainerRef}
          className="relative hidden sm:block w-56 md:w-72 lg:w-80"
        >
          <SearchInput
            ref={searchInputRef}
            value={searchQuery}
            onChange={setSearchQuery}
            onFocus={() => setSearchFocused(true)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search sources, incidents, pipelines..."
            shortcutHint="⌘K"
            ariaLabel="Global platform search"
          />

          {searchFocused && (
            <div
              role="listbox"
              aria-label="Global platform search results"
              className="absolute right-0 top-full z-50 mt-2 w-[420px] max-w-[92vw] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3 py-2 text-[11px] font-medium text-[var(--text-muted)]">
                <span>
                  {searchQuery.trim()
                    ? 'Platform search across all modules'
                    : 'Quick jump to module'}
                </span>
                {searching && <span className="font-mono">Searching...</span>}
              </div>

              <div className="max-h-96 overflow-y-auto p-1.5">
                {searchGroups.length === 0 && !searching ? (
                  <div className="px-3 py-8 text-center text-xs text-[var(--text-secondary)]">
                    No sources, datasets, pipelines, incidents, predictions, or modules match &ldquo;
                    {searchQuery}&rdquo;.
                  </div>
                ) : (
                  searchGroups.map((group) => {
                    const CatIcon = CATEGORY_ICONS[group.category] ?? CheckCircle2;
                    return (
                      <div key={group.category} className="mb-2 last:mb-0">
                        <div className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          <CatIcon className="h-3 w-3 text-[var(--accent-primary)]" />
                          <span>{group.category}</span>
                        </div>
                        <ul className="space-y-0.5">
                          {group.items.map((item) => (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => handleSelectRoute(item.path)}
                                className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-medium text-[var(--text-primary)]">
                                    {item.title}
                                  </p>
                                  <p className="truncate text-[11px] text-[var(--text-muted)]">
                                    {item.subtitle}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  {item.statusLabel && item.statusVariant && (
                                    <StatusBadge
                                      status={item.statusVariant}
                                      label={item.statusLabel}
                                    />
                                  )}
                                  <ArrowRight
                                    className="h-3.5 w-3.5 text-[var(--text-muted)]"
                                    aria-hidden="true"
                                  />
                                </div>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
                }
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {theme === 'dark' ? 'Light theme' : 'Dark theme'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Notifications */}
        <NotificationPanel />

        {/* Divider */}
        <div
          className="hidden sm:block h-5 w-px bg-[var(--border-subtle)]"
          aria-hidden="true"
        />

        {/* User Profile Dropdown */}
        <UserProfileDropdown />
      </div>
    </header>
  );
}
