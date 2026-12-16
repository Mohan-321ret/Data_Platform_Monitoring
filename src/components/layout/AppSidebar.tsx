import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/src/components/ui/tooltip';
import { useSidebar } from '@/src/hooks/useSidebar';
import { NAVIGATION_SECTIONS } from '@/src/mock-data/navigation';
import { cn } from '@/src/utils/cn';

function BrandMark() {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--accent-primary)] text-white">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-4.5 w-4.5"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 2L4 5.5v6.2c0 5.1 3.4 9.6 8 10.8 4.6-1.2 8-5.7 8-10.8V5.5L12 2z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    </div>
  );
}

interface SidebarContentProps {
  collapsed: boolean;
  onNavigate?: () => void;
  showCollapseToggle?: boolean;
  onToggleCollapse?: () => void;
}

function SidebarContent({
  collapsed,
  onNavigate,
  showCollapseToggle = true,
  onToggleCollapse,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-[var(--bg-sidebar)] text-[var(--text-primary)]">
      {/* Brand Header */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-[var(--border-subtle)] px-3.5',
          collapsed ? 'justify-center' : 'justify-between gap-2'
        )}
      >
        <NavLink
          to="/dashboard"
          onClick={onNavigate}
          className={cn(
            'flex items-center gap-2.5 min-w-0 rounded-md focus-visible:outline-none',
            collapsed && 'justify-center'
          )}
          title="DATA TRUST — Command Center"
        >
          <BrandMark />
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
                DATA TRUST
              </div>
              <div className="truncate text-[11px] font-medium text-[var(--text-muted)]">
                Enterprise Intelligence Platform
              </div>
            </div>
          )}
        </NavLink>
      </div>

      {/* Navigation Sections */}
      <nav
        aria-label="Primary navigation"
        className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5"
      >
        <TooltipProvider delayDuration={120}>
          {NAVIGATION_SECTIONS.map((section) => (
            <div key={section.id} className="space-y-1">
              {!collapsed ? (
                <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-[var(--text-muted)]">
                  {section.label}
                </div>
              ) : (
                <div
                  className="mx-auto my-2 h-px w-6 bg-[var(--border-subtle)]"
                  aria-hidden="true"
                />
              )}

              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  const linkElement = (
                    <NavLink
                      to={item.path}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center rounded-md text-sm transition-colors duration-150',
                          collapsed
                            ? 'h-9 w-full justify-center px-0'
                            : 'h-9 gap-3 px-2.5',
                          isActive
                            ? 'bg-[var(--bg-active)] font-medium text-[var(--accent-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0 transition-colors',
                              isActive
                                ? 'text-[var(--accent-primary)]'
                                : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                            )}
                            aria-hidden="true"
                          />
                          {!collapsed && (
                            <span className="truncate whitespace-nowrap">{item.label}</span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );

                  return (
                    <li key={item.id}>
                      {collapsed ? (
                        <Tooltip>
                          <TooltipTrigger asChild>{linkElement}</TooltipTrigger>
                          <TooltipContent side="right">{item.label}</TooltipContent>
                        </Tooltip>
                      ) : (
                        linkElement
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </TooltipProvider>
      </nav>

      {/* Collapse Toggle Footer */}
      {showCollapseToggle && onToggleCollapse && (
        <div className="shrink-0 border-t border-[var(--border-subtle)] p-2.5">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'flex h-9 w-full items-center rounded-md text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer',
              collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export function AppSidebar() {
  const { sidebarCollapsed, toggleSidebar, mobileSidebarOpen, setMobileSidebarOpen } =
    useSidebar();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:shrink-0 border-r border-[var(--border-subtle)] transition-[width] duration-200 ease-out',
          sidebarCollapsed ? 'w-[68px]' : 'w-[260px]'
        )}
      >
        <SidebarContent
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebar}
        />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-[272px] max-w-[85vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] shadow-xl">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 z-20 rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent
              collapsed={false}
              showCollapseToggle={false}
              onNavigate={() => setMobileSidebarOpen(false)}
            />
          </aside>
        </div>
      )}
    </>
  );
}
