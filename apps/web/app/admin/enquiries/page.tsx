'use client';

import { InboxPage } from '@/components/admin/inbox-page';
import { Pill } from '@/components/admin/table';
import { timeAgo } from '@/lib/format';
import type { EnquiryRow } from '@/lib/types';

export default function EnquiriesPage() {
  return (
    <InboxPage
      config={{
        title: 'Employer enquiries',
        description:
          'Hiring requirements submitted from the employers page and service pages. SLA: first call within one business hour.',
        path: '/admin/enquiries',
        statuses: ['new', 'contacted', 'qualified', 'closed'],
        emptyTitle: 'No employer enquiries yet',
        emptyBody: 'Requirements submitted from the employers page arrive here.',
        detailOf: (row) => {
          const enquiry = row as unknown as EnquiryRow;
          return [enquiry.location, enquiry.serviceType].filter(Boolean).join(' · ');
        },
        columns: [
          {
            key: 'company',
            label: 'Company',
            render: (row) => {
              const enquiry = row as unknown as EnquiryRow;
              return (
                <div>
                  <p className="font-semibold text-primary">{enquiry.company}</p>
                  <p className="text-xs text-muted-foreground">{enquiry.contactName}</p>
                </div>
              );
            },
          },
          {
            key: 'jobTitle',
            label: 'Requirement',
            render: (row) => {
              const enquiry = row as unknown as EnquiryRow;
              return (
                <div>
                  <p className="text-sm">{enquiry.jobTitle}</p>
                  <p className="text-xs text-muted-foreground">{enquiry.openings} openings</p>
                </div>
              );
            },
          },
          {
            key: 'contact',
            label: 'Contact',
            render: (row) => {
              const enquiry = row as unknown as EnquiryRow;
              return (
                <div>
                  <a href={`mailto:${enquiry.email}`} className="text-xs text-cta">
                    {enquiry.email}
                  </a>
                  <p className="text-xs text-muted-foreground">{enquiry.phone}</p>
                </div>
              );
            },
          },
          {
            key: 'message',
            label: 'Brief',
            render: (row) => {
              const enquiry = row as unknown as EnquiryRow;
              return (
                <p className="max-w-xs text-xs text-muted-foreground">
                  {enquiry.message ? `${enquiry.message.slice(0, 120)}${enquiry.message.length > 120 ? '…' : ''}` : '—'}
                </p>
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
