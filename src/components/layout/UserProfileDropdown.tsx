import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Moon,
  Settings,
  Sliders,
  Sun,
  User,
} from 'lucide-react';
import { ConfirmationDialog } from '@/src/components/common/ConfirmationDialog';
import { ReusableModal } from '@/src/components/common/ReusableModal';
import { Button } from '@/src/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/src/components/ui/dropdown-menu';
import { useNotifications } from '@/src/hooks/useNotifications';
import { useSidebar } from '@/src/hooks/useSidebar';
import { useTheme } from '@/src/hooks/useTheme';
import { MOCK_USER_PROFILE } from '@/src/mock-data/user';
import { cn } from '@/src/utils/cn';

function UserAvatar({
  src,
  alt,
  initials,
  size = 'sm',
}: {
  src: string;
  alt: string;
  initials: string;
  size?: 'sm' | 'lg';
}) {
  const [failed, setFailed] = useState(false);

  const sizeClass = size === 'lg' ? 'h-14 w-14 text-base' : 'h-8 w-8 text-xs';

  if (failed || !src) {
    return (
      <div
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]',
          sizeClass
        )}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn(
        'shrink-0 rounded-full border border-[var(--border-subtle)] object-cover',
        sizeClass
      )}
    />
  );
}

export function UserProfileDropdown() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { sidebarCollapsed, setSidebarCollapsed } = useSidebar();
  const { resetNotifications } = useNotifications();

  const [profileOpen, setProfileOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const user = MOCK_USER_PROFILE;

  const handleSimulatedSignOut = () => {
    resetNotifications();
    navigate('/dashboard');
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="User menu"
            className="flex items-center gap-2.5 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] cursor-pointer"
          >
            <UserAvatar
              src={user.avatarUrl}
              alt={user.name}
              initials={user.initials}
            />
            <div className="hidden md:block min-w-0">
              <div className="truncate text-xs font-semibold leading-tight text-[var(--text-primary)]">
                {user.name}
              </div>
              <div className="truncate text-[11px] leading-tight text-[var(--text-muted)]">
                {user.role}
              </div>
            </div>
            <ChevronDown
              className="hidden md:block h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
              aria-hidden="true"
            />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-0.5">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {user.name}
              </p>
              <p className="truncate text-xs text-[var(--text-muted)]">{user.email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setProfileOpen(true)}>
            <User className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            <span>My Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setPreferencesOpen(true)}>
            <Sliders className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Preferences</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate('/settings')}>
            <Settings className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Settings</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setSignOutOpen(true)}
            className="text-[var(--status-error)] focus:text-[var(--status-error)]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* My Profile Modal */}
      <ReusableModal
        open={profileOpen}
        onOpenChange={setProfileOpen}
        title="My Profile"
        description="Simulated Phase 1 enterprise user identity."
        footer={
          <Button variant="outline" onClick={() => setProfileOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 border-b border-[var(--border-subtle)] pb-4">
            <UserAvatar
              src={user.avatarUrl}
              alt={user.name}
              initials={user.initials}
              size="lg"
            />
            <div className="min-w-0">
              <div className="text-base font-semibold text-[var(--text-primary)]">
                {user.name}
              </div>
              <div className="text-sm text-[var(--text-secondary)]">{user.role}</div>
              <div className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
                {user.email}
              </div>
            </div>
          </div>
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[var(--text-muted)]">Organization</dt>
              <dd className="font-medium text-[var(--text-primary)]">
                {user.organization}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-muted)]">Department</dt>
              <dd className="font-medium text-[var(--text-primary)]">
                {user.department}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-muted)]">Region</dt>
              <dd className="font-medium text-[var(--text-primary)]">{user.location}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-muted)]">Timezone</dt>
              <dd className="font-mono text-xs font-medium text-[var(--text-primary)]">
                {user.timezone}
              </dd>
            </div>
          </dl>
        </div>
      </ReusableModal>

      {/* Preferences Modal */}
      <ReusableModal
        open={preferencesOpen}
        onOpenChange={setPreferencesOpen}
        title="Workspace Preferences"
        description="Customize your application shell appearance and navigation defaults."
        footer={
          <Button onClick={() => setPreferencesOpen(false)}>Done</Button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">
                Color Theme
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Saved locally and applied across all views.
              </div>
            </div>
            <div className="flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-1">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  theme === 'dark'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  theme === 'light'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Light</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">
                Sidebar Layout
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Collapse left navigation to icon-only mode on desktop.
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              {sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            </Button>
          </div>
        </div>
      </ReusableModal>

      {/* Sign Out Confirmation */}
      <ConfirmationDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        title="Sign out of DATA TRUST?"
        description="Phase 1 uses a simulated enterprise session. Confirming will reset temporary alert states and return to Command Center."
        confirmLabel="Sign Out"
        variant="destructive"
        onConfirm={handleSimulatedSignOut}
      />
    </>
  );
}
