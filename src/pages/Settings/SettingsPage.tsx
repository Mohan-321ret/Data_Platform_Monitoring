import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Building2,
  Gauge,
  Info,
  Plug,
  Settings,
  Shield,
  User,
  Users,
} from 'lucide-react';
import { LoadingState, PageHeader } from '@/src/components/common';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import { settingsService, type SettingsSnapshot } from '@/src/services/settingsService';
import type {
  EditableUserProfile,
  EnterpriseUser,
  IntegrationConnectorConfig,
  MonitoringThresholds,
  NotificationPreferenceItem,
  OrganizationSettings,
  PlatformRole,
  RoleModulePermission,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { IntegrationsTab } from './components/IntegrationsTab';
import {
  MonitoringConfigTab,
  NotificationPreferencesTab,
} from './components/MonitoringNotificationsTab';
import {
  OrganizationSettingsTab,
  UserProfileTab,
} from './components/OrganizationProfileTab';
import { RbacPermissionsTab } from './components/RbacPermissionsTab';
import { UserManagementTab } from './components/UserManagementTab';

type SettingsTabId =
  | 'organization'
  | 'profile'
  | 'users'
  | 'rbac'
  | 'notifications'
  | 'monitoring'
  | 'integrations';

const TABS: Array<{ id: SettingsTabId; label: string; icon: typeof Building2 }> = [
  { id: 'organization', label: 'Organization', icon: Building2 },
  { id: 'profile', label: 'User Profile', icon: User },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'rbac', label: 'Roles & Permissions', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'monitoring', label: 'Monitoring Config', icon: Gauge },
  { id: 'integrations', label: 'Integrations', icon: Plug },
];

export function SettingsPage() {
  useDocumentTitle('Administration & Settings');

  const [activeTab, setActiveTab] = useState<SettingsTabId>('organization');
  const [snapshot, setSnapshot] = useState<SettingsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await settingsService.getSettingsSnapshot();
      setSnapshot(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSaveOrg = async (next: OrganizationSettings) => {
    const updated = await settingsService.saveOrganizationSettings(next);
    setSnapshot(updated);
    setNotice('Organization settings saved to workspace state.');
  };

  const handleSaveProfile = async (next: EditableUserProfile) => {
    const updated = await settingsService.saveUserProfile(next);
    setSnapshot(updated);
    setNotice('User profile updated.');
  };

  const handleAddUser = async (
    input: Omit<EnterpriseUser, 'id' | 'lastLogin' | 'initials'>
  ) => {
    const updated = await settingsService.addUser(input);
    setSnapshot(updated);
    setNotice(`Added ${input.name} (${input.role}) to workspace directory.`);
  };

  const handleUpdateUser = async (
    id: string,
    patch: Partial<EnterpriseUser>
  ) => {
    const updated = await settingsService.updateUser(id, patch);
    setSnapshot(updated);
    setNotice('Updated user access record and recorded security audit event.');
  };

  const handleDeleteUser = async (id: string) => {
    const updated = await settingsService.deleteUser(id);
    setSnapshot(updated);
    setNotice('User removed from simulated directory.');
  };

  const handleSaveRbac = async (
    role: PlatformRole,
    rows: RoleModulePermission[]
  ) => {
    const updated = await settingsService.saveRolePermissions(role, rows);
    setSnapshot(updated);
    setNotice(`Saved RBAC permission matrix for ${role}.`);
  };

  const handleSaveNotificationPrefs = async (
    prefs: NotificationPreferenceItem[]
  ) => {
    const updated = await settingsService.saveNotificationPreferences(prefs);
    setSnapshot(updated);
    setNotice('Notification preferences updated.');
  };

  const handleSaveThresholds = async (next: MonitoringThresholds) => {
    const updated = await settingsService.saveMonitoringThresholds(next);
    setSnapshot(updated);
    setNotice(
      'Monitoring thresholds saved and applied to Resource Intelligence monitoring.'
    );
  };

  const handleUpdateIntegration = async (
    id: string,
    patch: Partial<IntegrationConnectorConfig>
  ) => {
    const updated = await settingsService.updateIntegrationConfig(id, patch);
    setSnapshot(updated);
    setNotice('Integration configuration saved.');
  };

  const handleTestConnection = async (id: string) => {
    const res = await settingsService.testIntegrationConnection(id);
    setSnapshot(res.snapshot);
    setNotice(res.message);
    return { success: res.success, message: res.message };
  };

  if (loading || !snapshot) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Administration & Settings"
          description="Manage organization settings, user directory, RBAC permissions, alert thresholds, and simulated platform integrations."
          icon={Settings}
        />
        <LoadingState variant="page" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Administration & Settings"
        description="Manage organization settings, user directory, RBAC permissions, alert thresholds, and simulated platform integrations."
        icon={Settings}
      />

      <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>
          Simulated Governance &amp; Configuration Console: All updates persist in shared local mock state, emit audit events, and propagate threshold adjustments across monitoring views.
        </span>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-medium text-emerald-200 underline hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tabbed Navigation */}
      <nav
        aria-label="Settings sections"
        className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] pb-3"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
                activeTab === tab.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {activeTab === 'organization' && (
        <OrganizationSettingsTab
          organization={snapshot.organization}
          onSaveOrganization={handleSaveOrg}
        />
      )}

      {activeTab === 'profile' && (
        <UserProfileTab
          profile={snapshot.profile}
          onSaveProfile={handleSaveProfile}
        />
      )}

      {activeTab === 'users' && (
        <UserManagementTab
          users={snapshot.users}
          onAddUser={handleAddUser}
          onUpdateUser={handleUpdateUser}
          onDeleteUser={handleDeleteUser}
        />
      )}

      {activeTab === 'rbac' && (
        <RbacPermissionsTab
          rbac={snapshot.rbac}
          onSaveRolePermissions={handleSaveRbac}
        />
      )}

      {activeTab === 'notifications' && (
        <NotificationPreferencesTab
          preferences={snapshot.notificationPreferences}
          onSavePreferences={handleSaveNotificationPrefs}
        />
      )}

      {activeTab === 'monitoring' && (
        <MonitoringConfigTab
          thresholds={snapshot.thresholds}
          onSaveThresholds={handleSaveThresholds}
        />
      )}

      {activeTab === 'integrations' && (
        <IntegrationsTab
          integrations={snapshot.integrations}
          onUpdateIntegration={handleUpdateIntegration}
          onTestConnection={handleTestConnection}
        />
      )}
    </div>
  );
}
