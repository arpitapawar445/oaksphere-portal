'use client';

import { InboxPage } from '@/components/admin/inbox-page';
import { Pill } from '@/components/admin/table';
import { timeAgo } from '@/lib/format';
import type { ApplicationRow, NoteRow, ResumeRef } from '@/lib/types';

const STATUS_TONES: Record<string, 'neutral' | 'cta' | 'success' | 'danger' | 'primary'> = {
  applied: 'neutral',
  screening: 'cta',
  interview: 'primary',
  offered: 'cta',
  hired: 'success',
  rejected: 'danger',
};

export default function ApplicationsPage() {
  return (
    <InboxPage
      config={{
        title: 'Applications',
        description:
          'Every application received from the jobs board. Move a candidate through the pipeline and keep the trail auditable.',
        path: '/admin/applications',
        statuses: ['applied', 'screening', 'interview', 'offered', 'hired', 'rejected'],
        resumeOwner: 'applications',
        emptyTitle: 'No applications yet',
        emptyBody: 'Applications submitted from a job page land here instantly.',
        detailOf: (row) => {
          const application = row as unknown as ApplicationRow;
          return [application.expectedCtc, application.noticePeriod].filter(Boolean).join(' · ');
        },
        columns: [
          {
            key: 'name',
            label: 'Candidate',
            render: (row) => {
              const application = row as unknown as ApplicationRow;
              return (
                <div>
                  <p className="font-semibold text-primary">{application.name}</p>
                  <p className="text-xs text-muted-foreground">{application.email}</p>
                  <p className="text-xs text-muted-foreground">{application.phone}</p>
                </div>
              );
            },
          },
          {
            key: 'jobTitle',
            label: 'Role',
            render: (row) => {
              const application = row as unknown as ApplicationRow;
              return (
                <div>
                  <p className="text-sm">{application.jobTitle}</p>
                  <a
                    href={`/jobs/${application.jobSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-cta"
                  >
                    View posting
                  </a>
                </div>
              );
            },
          },
          {
            key: 'status',
            label: 'Status',
            render: (row) => {
              const status = String(row.status ?? '');
              const notes = ((row.notes as NoteRow[]) ?? []).length;
              return (
                <div className="space-y-1.5">
                  <Pill tone={STATUS_TONES[status] ?? 'neutral'}>{status}</Pill>
                  {notes ? <p className="text-xs text-muted-foreground">{notes} notes</p> : null}
                </div>
              );
            },
          },
          {
            key: 'resumeRef',
            label: 'Resume',
            render: (row) => {
              const resume = row.resume as ResumeRef | null;
              return resume ? (
                <p className="text-xs text-muted-foreground">{resume.originalName ?? 'Attached'}</p>
              ) : (
                <p className="text-xs text-muted-foreground">Not attached</p>
              );
            },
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
