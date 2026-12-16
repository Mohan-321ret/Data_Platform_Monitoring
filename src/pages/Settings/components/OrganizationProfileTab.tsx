import { useState } from 'react';
import { Moon, PanelLeftClose, PanelLeftOpen, RotateCcw, Save, Sun } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { useNotifications } from '@/src/hooks/useNotifications';
import { useSidebar } from '@/src/hooks/useSidebar';
import { useTheme } from '@/src/hooks/useTheme';
import type { EditableUserProfile, OrganizationSettings, PlatformEnvironment, PlatformRole } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface OrganizationTabProps {
  organization: OrganizationSettings;
  onSaveOrganization: (next: OrganizationSettings) => Promise<void>;
}

export function OrganizationSettingsTab({
  organization,
  onSaveOrganization,
}: OrganizationTabProps) {
  const [form, setForm] = useState<OrganizationSettings>(organization);
  const [saving, setSaving] = useState(false);

  const { theme, setTheme } = useTheme();
  const { sidebarCollapsed, setSidebarCollapsed } = useSidebar();
  const { notifications, unreadCount, resetNotifications } = useNotifications();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveOrganization(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4 text-xs"
      >
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Organization &amp; Workspace Identity
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Configure tenant naming, timezone formatting, and default execution environment across the platform.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Organization Name</span>
            <Input
              required
              value={form.organizationName}
              onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Workspace Name</span>
            <Input
              required
              value={form.workspaceName}
              onChange={(e) => setForm({ ...form, workspaceName: e.target.value })}
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Organization ID (Mock)</span>
            <Input value={form.organizationId} disabled className="font-mono opacity-75" />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Industry</span>
            <Input
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Time Zone</span>
            <select
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
            >
              <option value="UTC">UTC (Coordinated Universal Time)</option>
              <option value="America/New_York">America/New_York (EST/EDT)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
              <option value="Europe/London">Europe/London (GMT/BST)</option>
              <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Date Format</span>
            <select
              value={form.dateFormat}
              onChange={(e) =>
                setForm({
                  ...form,
                  dateFormat: e.target.value as OrganizationSettings['dateFormat'],
                })
              }
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
            >
              <option value="YYYY-MM-DD">YYYY-MM-DD (ISO 8601)</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Default Environment</span>
            <select
              value={form.defaultEnvironment}
              onChange={(e) =>
                setForm({
                  ...form,
                  defaultEnvironment: e.target.value as PlatformEnvironment,
                })
              }
              className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
            >
              <option value="Production">Production</option>
              <option value="Staging">Staging</option>
              <option value="Development">Development</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Workspace Description</span>
          <textarea
            rows={3}
            value={form.workspaceDescription}
            onChange={(e) => setForm({ ...form, workspaceDescription: e.target.value })}
            className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
        </label>

        <div className="flex justify-end pt-2">
          <Button type="submit" size="sm" disabled={saving}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Organization Settings'}</span>
          </Button>
        </div>
      </form>

      {/* Preserved Workspace Shell Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Workspace Shell Preferences</CardTitle>
          <CardDescription>
            Display theme, sidebar layout, and simulated alert queue controls persisted locally in your browser.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-[var(--border-subtle)]">
          <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">Interface Theme</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Switch between dark enterprise console and light workspace modes.
              </div>
            </div>
            <div className="inline-flex w-fit items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-1">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  theme === 'dark'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  theme === 'light'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Light</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">Desktop Sidebar State</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Toggle between expanded navigation labels and compact icon rail.
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-fit"
            >
              {sidebarCollapsed ? (
                <>
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Expand Sidebar</span>
                </>
              ) : (
                <>
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </Button>
          </div>

          <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">Simulated Notification Feed</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Currently showing {notifications.length} alerts ({unreadCount} unread) in the top bar panel.
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={resetNotifications}
              className="w-fit"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restore Sample Alerts</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface UserProfileTabProps {
  profile: EditableUserProfile;
  onSaveProfile: (next: EditableUserProfile) => Promise<void>;
}

export function UserProfileTab({ profile, onSaveProfile }: UserProfileTabProps) {
  const [form, setForm] = useState<EditableUserProfile>(profile);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5 text-xs"
    >
      <div className="flex flex-wrap items-center gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] text-lg font-semibold text-[var(--accent-primary)]">
          {form.initials}
        </div>
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            {form.fullName}
          </h3>
          <div className="text-xs text-[var(--text-secondary)]">
            {form.jobTitle} · {form.department}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
            Role: {form.assignedRole} · Last Login: {form.lastLogin}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Full Name</span>
          <Input
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Email Address</span>
          <Input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Job Title</span>
          <Input
            value={form.jobTitle}
            onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Department</span>
          <Input
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          />
        </label>
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Assigned Role</span>
          <select
            value={form.assignedRole}
            onChange={(e) =>
              setForm({ ...form, assignedRole: e.target.value as PlatformRole })
            }
            className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
          >
            <option value="Administrator">Administrator</option>
            <option value="Data Engineer">Data Engineer</option>
            <option value="Platform Engineer">Platform Engineer</option>
            <option value="Data Analyst">Data Analyst</option>
            <option value="Viewer">Viewer</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="font-medium text-[var(--text-secondary)]">Timezone</span>
          <Input
            value={form.timezone}
            onChange={(e) => setForm({ ...form, timezone: e.target.value })}
          />
        </label>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" size="sm" disabled={saving}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
        </Button>
      </div>
    </form>
  );
}
