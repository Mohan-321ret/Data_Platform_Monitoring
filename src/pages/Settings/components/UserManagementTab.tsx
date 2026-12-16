import { useMemo, useState } from 'react';
import { Edit2, Eye, Plus, Power, Trash2, Users } from 'lucide-react';
import {
  ConfirmationDialog,
  DataTable,
  FilterDropdown,
  ReusableModal,
  SearchInput,
  StatusBadge,
} from '@/src/components/common';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type {
  EnterpriseUser,
  FilterOption,
  PlatformRole,
  TableColumn,
} from '@/src/types';

interface UserManagementTabProps {
  users: EnterpriseUser[];
  onAddUser: (input: Omit<EnterpriseUser, 'id' | 'lastLogin' | 'initials'>) => Promise<void>;
  onUpdateUser: (id: string, patch: Partial<EnterpriseUser>) => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
}

const ROLES: PlatformRole[] = [
  'Administrator',
  'Data Engineer',
  'Platform Engineer',
  'Data Analyst',
  'Viewer',
];

export function UserManagementTab({
  users,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
}: UserManagementTabProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<EnterpriseUser | null>(null);
  const [viewingUser, setViewingUser] = useState<EnterpriseUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<EnterpriseUser | null>(null);

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formJobTitle, setFormJobTitle] = useState('');
  const [formDepartment, setFormDepartment] = useState('Data Engineering');
  const [formRole, setFormRole] = useState<PlatformRole>('Data Engineer');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');

  const roleOptions: FilterOption[] = [
    { value: 'all', label: 'All Roles', count: users.length },
    ...ROLES.map((r) => ({
      value: r,
      label: r,
      count: users.filter((u) => u.role === r).length,
    })),
  ];

  const statusOptions: FilterOption[] = [
    { value: 'all', label: 'All Statuses', count: users.length },
    { value: 'Active', label: 'Active', count: users.filter((u) => u.status === 'Active').length },
    { value: 'Inactive', label: 'Inactive', count: users.filter((u) => u.status === 'Inactive').length },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormJobTitle('Data Reliability Engineer');
    setFormDepartment('Data Engineering');
    setFormRole('Data Engineer');
    setFormStatus('Active');
    setModalOpen(true);
  };

  const openEditModal = (user: EnterpriseUser) => {
    setEditingUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormJobTitle(user.jobTitle);
    setFormDepartment(user.department);
    setFormRole(user.role);
    setFormStatus(user.status);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      await onUpdateUser(editingUser.id, {
        name: formName.trim(),
        email: formEmail.trim(),
        jobTitle: formJobTitle.trim(),
        department: formDepartment.trim(),
        role: formRole,
        status: formStatus,
      });
    } else {
      await onAddUser({
        name: formName.trim(),
        email: formEmail.trim(),
        jobTitle: formJobTitle.trim(),
        department: formDepartment.trim(),
        role: formRole,
        status: formStatus,
      });
    }
    setModalOpen(false);
  };

  const columns: TableColumn<EnterpriseUser>[] = [
    {
      key: 'name',
      header: 'User',
      sortable: true,
      sortAccessor: (row) => row.name,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--accent-soft)] font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
            {row.initials}
          </span>
          <div>
            <div className="text-xs font-semibold text-[var(--text-primary)]">{row.name}</div>
            <div className="font-mono text-[11px] text-[var(--text-muted)]">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      sortAccessor: (row) => row.role,
      render: (row) => (
        <select
          aria-label={`Assign role for ${row.name}`}
          value={row.role}
          onChange={(e) =>
            void onUpdateUser(row.id, { role: e.target.value as PlatformRole })
          }
          className="h-8 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 text-xs text-[var(--text-primary)]"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      sortAccessor: (row) => row.department,
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)]">{row.department}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortAccessor: (row) => row.status,
      render: (row) => (
        <StatusBadge
          status={row.status === 'Active' ? 'healthy' : 'neutral'}
          label={row.status}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1">
          <Button variant="outline" size="sm" onClick={() => setViewingUser(row)}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Details</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => openEditModal(row)}>
            <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              void onUpdateUser(row.id, {
                status: row.status === 'Active' ? 'Inactive' : 'Active',
              })
            }
          >
            <Power className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{row.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeletingUser(row)}
          >
            <Trash2 className="h-3.5 w-3.5 text-[var(--status-error)]" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Users className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>User Directory &amp; Access Assignment</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Manage workspace operators, assign RBAC roles, and toggle simulated active status.
          </p>
        </div>
        <Button size="sm" onClick={openCreateModal}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add User</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search name, email, department..."
            className="w-64"
          />
          <FilterDropdown
            label="Role"
            options={roleOptions}
            selectedValue={roleFilter}
            onSelect={setRoleFilter}
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            selectedValue={statusFilter}
            onSelect={setStatusFilter}
          />
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {filtered.length} users
        </span>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.id}
        emptyTitle="No matching users"
        emptyDescription="Clear filters or add a new enterprise user."
      />

      {/* Add / Edit Modal */}
      <ReusableModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingUser ? `Edit User — ${editingUser.name}` : 'Add Enterprise User'}
        description="Manage simulated user directory record and initial RBAC assignment."
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Full Name</span>
            <Input required value={formName} onChange={(e) => setFormName(e.target.value)} />
          </label>
          <label className="block space-y-1">
            <span className="font-medium text-[var(--text-secondary)]">Email</span>
            <Input
              type="email"
              required
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
            />
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">Job Title</span>
              <Input
                required
                value={formJobTitle}
                onChange={(e) => setFormJobTitle(e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">Department</span>
              <Input
                required
                value={formDepartment}
                onChange={(e) => setFormDepartment(e.target.value)}
              />
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">Role</span>
              <select
                value={formRole}
                onChange={(e) => setFormRole(e.target.value as PlatformRole)}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-[var(--text-secondary)]">Status</span>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as 'Active' | 'Inactive')}
                className="h-9 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-xs text-[var(--text-primary)]"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingUser ? 'Save User' : 'Create User'}</Button>
          </div>
        </form>
      </ReusableModal>

      {/* View User Details Modal */}
      <ReusableModal
        open={Boolean(viewingUser)}
        onOpenChange={(open) => {
          if (!open) setViewingUser(null);
        }}
        title={viewingUser ? `${viewingUser.name} (${viewingUser.id})` : 'User Details'}
        footer={<Button onClick={() => setViewingUser(null)}>Close</Button>}
      >
        {viewingUser && (
          <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[var(--text-muted)]">Email</dt>
              <dd className="font-mono text-[var(--text-primary)]">{viewingUser.email}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Role</dt>
              <dd className="font-semibold text-[var(--accent-primary)]">{viewingUser.role}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Department</dt>
              <dd className="text-[var(--text-primary)]">{viewingUser.department}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Job Title</dt>
              <dd className="text-[var(--text-primary)]">{viewingUser.jobTitle}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Status</dt>
              <dd className="text-[var(--text-primary)]">{viewingUser.status}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Last Login</dt>
              <dd className="font-mono text-[var(--text-primary)]">{viewingUser.lastLogin}</dd>
            </div>
          </dl>
        )}
      </ReusableModal>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => {
          if (!open) setDeletingUser(null);
        }}
        title={`Remove ${deletingUser?.name ?? 'user'}?`}
        description="This removes the user from the simulated enterprise directory and records a security audit log."
        confirmLabel="Delete User"
        variant="destructive"
        onConfirm={() => {
          if (deletingUser) {
            void onDeleteUser(deletingUser.id);
            setDeletingUser(null);
          }
        }}
      />
    </div>
  );
}
