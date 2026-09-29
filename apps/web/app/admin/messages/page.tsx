'use client';

import { InboxPage } from '@/components/admin/inbox-page';
import { Pill } from '@/components/admin/table';
import { timeAgo } from '@/lib/format';
import type { MessageRow } from '@/lib/types';

export default function MessagesPage() {
  return (
    <InboxPage
      config={{
        title: 'Contact messages',
        description: 'General enquiries submitted from the contact page and city shortcuts.',
        path: '/admin/contact-messages',
        statuses: ['new', 'read', 'replied'],
        emptyTitle: 'No messages yet',
        emptyBody: 'Contact form submissions arrive here.',
        detailOf: (row) => {
          const message = row as unknown as MessageRow;
          return [message.company, message.city].filter(Boolean).join(' · ');
        },
        columns: [
          {
            key: 'subject',
            label: 'Subject',
            render: (row) => {
              const message = row as unknown as MessageRow;
              return (
                <div className="max-w-xs">
                  <p className="font-semibold text-primary">{message.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {message.message.slice(0, 110)}
                    {message.message.length > 110 ? '…' : ''}
                  </p>
                </div>
              );
            },
          },
          {
            key: 'name',
            label: 'From',
            render: (row) => {
              const message = row as unknown as MessageRow;
              return (
                <div>
                  <p className="text-sm">{message.name}</p>
                  <a href={`mailto:${message.email}`} className="text-xs text-cta">
                    {message.email}
                  </a>
                  <p className="text-xs text-muted-foreground">{message.phone}</p>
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
