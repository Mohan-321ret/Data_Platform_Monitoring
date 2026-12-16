import { useEffect, useState } from 'react';
import { Lock, Save, Shield } from 'lucide-react';
import { StatusBadge } from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import type {
  PermissionAction,
  PlatformRole,
  RoleModulePermission,
} from '@/src/types';
import { cn } from '@/src/utils/cn';

interface RbacPermissionsTabProps {
  rbac: Record<PlatformRole, RoleModulePermission[]>;
  onSaveRolePermissions: (
    role: PlatformRole,
    rows: RoleModulePermission[]
  ) => Promise<void>;
}

const ROLES: PlatformRole[] = [
  'Administrator',
  'Data Engineer',
  'Platform Engineer',
  'Data Analyst',
  'Viewer',
];

const ACTIONS: Array<{
  key: PermissionAction;
  label: string;
  tier: 'Read-Only' | 'Operational';
}> = [
  { key: 'view', label: 'View', tier: 'Read-Only' },
  { key: 'create', label: 'Create', tier: 'Operational' },
  { key: 'edit', label: 'Edit', tier: 'Operational' },
  { key: 'delete', label: 'Delete', tier: 'Operational' },
  { key: 'approve', label: 'Approve', tier: 'Operational' },
  { key: 'execute', label: 'Execute', tier: 'Operational' },
];

export function RbacPermissionsTab({
  rbac,
  onSaveRolePermissions,
}: RbacPermissionsTabProps) {
  const [selectedRole, setSelectedRole] = useState<PlatformRole>('Data Engineer');
  const [draftRows, setDraftRows] = useState<RoleModulePermission[]>(
    rbac[selectedRole]
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraftRows(
      rbac[selectedRole].map((r) => ({
        ...r,
        permissions: { ...r.permissions },
      }))
    );
  }, [rbac, selectedRole]);

  const togglePermission = (moduleName: string, action: PermissionAction) => {
    setDraftRows((prev) =>
      prev.map((row) =>
        row.moduleName === moduleName
          ? {
              ...row,
              permissions: {
                ...row.permissions,
                [action]: !row.permissions[action],
              },
            }
          : row
      )
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveRolePermissions(selectedRole, draftRows);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Shield className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Role-Based Access Control (RBAC) Matrix</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Configure simulated module permissions per role, distinguishing Read-Only visibility from Operational mutation, approval, and execution rights.
          </p>
        </div>
        <Button size="sm" onClick={() => void handleSave()} disabled={saving}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saving ? 'Saving...' : `Save ${selectedRole} Permissions`}</span>
        </Button>
      </div>

      {/* Role Selector */}
      <div className="flex flex-wrap items-center gap-1.5">
        {ROLES.map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => setSelectedRole(role)}
            className={cn(
              'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
              selectedRole === role
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {role}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-[11px] text-[var(--text-secondary)]">
        <span className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          <span>
            <strong className="text-[var(--text-primary)]">Read-Only Access:</strong> View module dashboards and telemetry only.
          </span>
        </span>
        <span>
          <strong className="text-[var(--accent-primary)]">Operational Access:</strong> Create, Edit, Delete, Approve recovery/optimization, or Execute simulations.
        </span>
      </div>

      {/* Matrix Table */}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/50 text-[var(--text-secondary)]">
            <tr>
              <th className="px-4 py-3 font-semibold">Platform Module</th>
              <th className="px-3 py-3 font-semibold">Access Tier</th>
              {ACTIONS.map((act) => (
                <th key={act.key} className="px-3 py-3 text-center font-semibold">
                  <div>{act.label}</div>
                  <div className="text-[10px] font-normal text-[var(--text-muted)]">
                    {act.tier}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {draftRows.map((row) => {
              const hasOperational =
                row.permissions.create ||
                row.permissions.edit ||
                row.permissions.delete ||
                row.permissions.approve ||
                row.permissions.execute;
              const tierLabel = hasOperational
                ? 'Operational'
                : row.permissions.view
                ? 'Read-Only'
                : 'Restricted';
              return (
                <tr
                  key={row.moduleName}
                  className="hover:bg-[var(--bg-hover)]/40 transition-colors"
                >
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-[var(--text-primary)]">
                      {row.moduleName}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--text-muted)]">
                      {row.route}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge
                      status={
                        tierLabel === 'Operational'
                          ? 'info'
                          : tierLabel === 'Read-Only'
                          ? 'neutral'
                          : 'critical'
                      }
                      label={tierLabel}
                    />
                  </td>
                  {ACTIONS.map((act) => (
                    <td key={act.key} className="px-3 py-2.5 text-center">
                      <input
                        type="checkbox"
                        aria-label={`${selectedRole} ${row.moduleName} ${act.label}`}
                        checked={row.permissions[act.key]}
                        onChange={() => togglePermission(row.moduleName, act.key)}
                        className="h-4 w-4 accent-[var(--accent-primary)] cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
