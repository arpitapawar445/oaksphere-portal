'use client';

import { useState } from 'react';
import { Loader2, UserPlus } from 'lucide-react';
import { AdminPageHeader, AdminTable, Pill } from '@/components/admin/table';
import { useToast } from '@/components/toast';
import { Field, Input, Select } from '@/components/ui';
import { adminDelete, adminPost, rowsOf, useAdminData, useSession } from '@/lib/admin';
import { timeAgo } from '@/lib/format';
import type { TeamMemberRow } from '@/lib/types';

const ROLES = ['admin', 'recruiter', 'viewer'] as const;

export default function AdminUsersPage() {
  const { token } = useSession();
  const toast = useToast();
  const { data, loading, error, reload } = useAdminData<unknown>('/admin/users', token);
  const { rows, total } = rowsOf<TeamMemberRow>(data);

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'recruiter' });

  const create = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    try {
      const result = await adminPost('/admin/users', form, token);
      if (result.ok) {
        toast.success('Teammate added', `${form.email} can now sign in.`);
        setForm({ name: '', email: '', password: '', role: 'recruiter' });
        setOpen(false);
        await reload();
      } else {
        toast.error('Could not add teammate', result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (row: TeamMemberRow) => {
    if (!token) return;
    if (!window.confirm(`Deactivate ${row.email}? Their history is preserved.`)) return;
    const result = await adminDelete(`/admin/users/${row._id}`, token);
    if (result.ok) {
      toast.success('Deactivated', row.email);
      await reload();
    } else {
      toast.error('Could not deactivate', result.message);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Team & roles"
        description="Admins manage everything, recruiters work the pipeline, viewers can read but never change."
        actions={
          <button type="button" onClick={() => setOpen((value) => !value)} className="btn-cta px-4 py-2.5 text-sm">
            <UserPlus size={16} />
            Add teammate
          </button>
        }
      />

      {error ? (
        <div className="mb-4 rounded-xl border border-cta/40 bg-cta/10 p-4 text-sm">
          <p className="font-semibold text-primary">Admin access required</p>
          <p className="mt-1 text-muted-foreground">{error}</p>
        </div>
      ) : null}

      {open ? (
        <form onSubmit={create} className="mb-6 rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="user-name" required>
              <Input
                id="user-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </Field>
            <Field label="Email" htmlFor="user-email" required>
              <Input
                id="user-email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </Field>
            <Field label="Temporary password" htmlFor="user-password" required hint="Minimum 8 characters">
              <Input
                id="user-password"
                type="text"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                required
              />
            </Field>
            <Field label="Role" htmlFor="user-role">
              <Select
                id="user-role"
                value={form.role}
                onChange={(event) => setForm({ ...form, role: event.target.value })}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="mt-5 flex gap-3">
            <button type="submit" className="btn-cta px-5 py-2.5 text-sm" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" size={16} /> : null}
              Create user
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn-outline px-5 py-2.5 text-sm">
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <AdminTable
        columns={[
          {
            key: 'name',
            label: 'Teammate',
            render: (row) => {
              const member = row as unknown as TeamMemberRow;
              return (
                <div>
                  <p className="font-semibold text-primary">{member.name}</p>
                  <p className="text-xs text-muted-foreground">{member.email}</p>
                </div>
              );
            },
          },
          {
            key: 'role',
            label: 'Role',
            render: (row) => {
              const role = String(row.role);
              return <Pill tone={role === 'admin' ? 'primary' : role === 'recruiter' ? 'cta' : 'neutral'}>{role}</Pill>;
            },
          },
          {
            key: 'isActive',
            label: 'Status',
            render: (row) => (
              <Pill tone={row.isActive ? 'success' : 'danger'}>
                {row.isActive ? 'active' : 'deactivated'}
              </Pill>
            ),
          },
          {
            key: 'lastLoginAt',
            label: 'Last sign-in',
            render: (row) => (
              <span className="text-xs text-muted-foreground">
                {row.lastLoginAt ? timeAgo(String(row.lastLoginAt)) : 'never'}
              </span>
            ),
          },
        ]}
        rows={rows}
        loading={loading}
        keyOf={(row) => String(row._id)}
        emptyTitle="No teammates yet"
        emptyBody="Create a recruiter or viewer account so the pipeline is not all on one login."
        actions={(row) =>
          row.isActive ? (
            <button
              type="button"
              onClick={() => void deactivate(row as unknown as TeamMemberRow)}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:border-red-400"
            >
              Deactivate
            </button>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          )
        }
      />

      <p className="mt-3 text-xs text-muted-foreground">{total} team members</p>
    </div>
  );
}
