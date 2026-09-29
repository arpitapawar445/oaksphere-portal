'use client';

import { InboxPage } from '@/components/admin/inbox-page';
import { Pill } from '@/components/admin/table';
import { timeAgo } from '@/lib/format';
import type { LeadRow } from '@/lib/types';

const TYPE_TONES: Record<string, 'primary' | 'cta' | 'neutral'> = {
  employer: 'primary',
  candidate: 'cta',
  modal: 'neutral',
  'early-access': 'neutral',
};

export default function LeadsPage() {
  return (
    <InboxPage
      config={{
        title: 'Leads',
        description:
          'Every submission from the Quick Inquiry tabs, the consultation modal and the platform teaser.',
        path: '/admin/leads',
        statuses: ['new', 'contacted', 'qualified', 'closed', 'spam'],
        emptyTitle: 'No leads yet',
        emptyBody: 'Homepage submissions land here within seconds of the visitor hitting send.',
        detailOf: (row) => {
          const lead = row as unknown as LeadRow;
          return [lead.summary, lead.company].filter(Boolean).join(' · ');
        },
        columns: [
          {
            key: 'name',
            label: 'Contact',
            render: (row) => {
              const lead = row as unknown as LeadRow;
              return (
                <div>
                  <p className="font-semibold text-primary">{lead.name || '—'}</p>
                  {lead.email ? <p className="text-xs text-muted-foreground">{lead.email}</p> : null}
                  {lead.phone ? <p className="text-xs text-muted-foreground">{lead.phone}</p> : null}
                </div>
              );
            },
          },
          {
            key: 'type',
            label: 'Source',
            render: (row) => (
              <Pill tone={TYPE_TONES[String(row.type)] ?? 'neutral'}>{String(row.type)}</Pill>
            ),
          },
          {
            key: 'summary',
            label: 'Detail',
            render: (row) => {
              const lead = row as unknown as LeadRow;
              return (
                <div className="max-w-xs">
                  <p className="text-sm">{lead.summary || '—'}</p>
                  {lead.company ? (
                    <p className="text-xs text-muted-foreground">{lead.company}</p>
                  ) : null}
                </div>
              );
            },
          },
          {
            key: 'status',
            label: 'Status',
            render: (row) => <Pill tone="cta">{String(row.status)}</Pill>,
          },
          {
            key: 'createdAt',
            label: 'Received',
            render: (row) => (
              <span className="text-xs text-muted-foreground">{timeAgo(String(row.createdAt))}</span>
            ),
          },
        ],
      }}
    />
  );
}
