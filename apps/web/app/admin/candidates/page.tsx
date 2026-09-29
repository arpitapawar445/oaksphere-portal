'use client';

import { InboxPage } from '@/components/admin/inbox-page';
import { Pill } from '@/components/admin/table';
import { timeAgo } from '@/lib/format';
import type { CandidateRow } from '@/lib/types';

export default function CandidatesPage() {
  return (
    <InboxPage
      config={{
        title: 'Candidates',
        description:
          'The profile bench. Repeat submissions update the existing record instead of creating duplicates.',
        path: '/admin/candidates',
        statuses: ['new', 'contacted', 'shortlisted', 'placed', 'rejected'],
        resumeOwner: 'candidates',
        emptyTitle: 'No candidate profiles yet',
        emptyBody: 'Profiles submitted from the candidates page appear here with their resume.',
        detailOf: (row) => {
          const candidate = row as unknown as CandidateRow;
          return [candidate.preferredRole, `${candidate.experience} yrs`, candidate.currentCity]
            .filter(Boolean)
            .join(' · ');
        },
        columns: [
          {
            key: 'name',
            label: 'Candidate',
            render: (row) => {
              const candidate = row as unknown as CandidateRow;
              return (
                <div>
                  <p className="font-semibold text-primary">{candidate.name}</p>
                  <p className="text-xs text-muted-foreground">{candidate.email}</p>
                  <p className="text-xs text-muted-foreground">{candidate.phone}</p>
                </div>
              );
            },
          },
          {
            key: 'preferredRole',
            label: 'Looking for',
            render: (row) => {
              const candidate = row as unknown as CandidateRow;
              return (
                <div>
                  <p className="text-sm">{candidate.preferredRole}</p>
                  <p className="text-xs text-muted-foreground">{candidate.experience} yrs experience</p>
                </div>
              );
            },
          },
          {
            key: 'skills',
            label: 'Skills',
            render: (row) => {
              const skills = ((row.skills as string[]) ?? []).slice(0, 4);
              if (!skills.length) return <span className="text-xs text-muted-foreground">—</span>;
              return (
                <ul className="flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-primary"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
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
            label: 'Added',
            render: (row) => (
              <span className="text-xs text-muted-foreground">{timeAgo(String(row.createdAt))}</span>
            ),
          },
        ],
      }}
    />
  );
}
