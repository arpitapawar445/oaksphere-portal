'use client';

import Link from 'next/link';
import { AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { useAdminData, useSession } from '@/lib/admin';
import { AdminPageHeader, AdminTable, MetricCard, Pill } from '@/components/admin/table';
import type { AdminOverview } from '@/lib/types';
import { timeAgo } from '@/lib/format';

export default function AdminOverviewPage() {
  const { token } = useSession();
  const { data, loading, reload } = useAdminData<AdminOverview>('/admin/overview', token);
  const attention = data?.needsAttention;

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        description="Everything submitted through the website, plus what still needs a human."
        actions={
          <button
            type="button"
            onClick={() => void reload()}
            className="btn-outline px-4 py-2.5 text-sm"
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : undefined} />
            Refresh
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="New leads"
          value={attention?.newLeads ?? '—'}
          hint="Homepage & modal enquiries awaiting first contact"
          tone="cta"
        />
        <MetricCard
          label="Applications in review"
          value={attention?.applicationsInReview ?? '—'}
          hint="Awaiting screening"
        />
        <MetricCard
          label="New employer enquiries"
          value={attention?.newEnquiries ?? '—'}
          hint="SLA: 1 business hour"
        />
        <MetricCard
          label="Unread messages"
          value={attention?.newMessages ?? '—'}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total applications" value={data?.totals.applications ?? '—'} />
        <MetricCard label="Candidates on file" value={data?.totals.candidates ?? '—'} hint={`${data?.totals.resumes ?? 0} with a resume`} />
        <MetricCard label="Jobs" value={data?.totals.jobs ?? '—'} hint={`${data?.byStatus.jobs.published ?? 0} published`} />
        <MetricCard label="Total leads" value={data?.totals.leads ?? '—'} />
      </div>

      {attention?.failedNotifications ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-cta/40 bg-cta/10 p-4 text-sm">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-cta" />
          <div>
            <p className="font-semibold text-primary">
              {attention.failedNotifications} notification
              {attention.failedNotifications === 1 ? '' : 's'} failed to send
            </p>
            <p className="mt-1 text-muted-foreground">
              Check the SMTP credentials and the delivery log before they pile up.
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold">Recent leads</h2>
            <Link href="/admin/leads" className="inline-flex items-center gap-1.5 text-sm font-semibold text-cta">
              View all
              <ArrowRight size={14} />
            </Link>
          </div>
          <AdminTable
            keyOf={(row) => String(row._id)}
            loading={loading}
            rows={data?.recent.leads ?? []}
            emptyTitle="No leads yet"
            emptyBody="Submissions from the homepage forms land here within seconds."
            columns={[
              { key: 'name', label: 'Name' },
              {
                key: 'type',
                label: 'Type',
                render: (row) => <Pill tone="primary">{String(row.type)}</Pill>,
              },
              { key: 'summary', label: 'Detail' },
              {
                key: 'createdAt',
                label: 'When',
                render: (row) => timeAgo(String(row.createdAt)),
              },
            ]}
          />
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold">Recent applications</h2>
            <Link
              href="/admin/applications"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cta"
            >
              View all
              <ArrowRight size={14} />
            </Link>
          </div>
          <AdminTable
            keyOf={(row) => String(row._id)}
            loading={loading}
            rows={data?.recent.applications ?? []}
            emptyTitle="No applications yet"
            emptyBody="Applications from the jobs board appear here."
            columns={[
              { key: 'name', label: 'Candidate' },
              { key: 'jobTitle', label: 'Role' },
              {
                key: 'status',
                label: 'Status',
                render: (row) => <Pill tone="cta">{String(row.status)}</Pill>,
              },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
