'use client';

import { useState } from 'react';
import { candidateLeadSchema, employerLeadSchema } from '@oak/validators';
import { submitLead } from '@/lib/submissions';
import { cn } from '@/components/ui';
import { LeadForm } from './lead-form';

const TABS = [
  { id: 'employer', label: "I'm Hiring" },
  { id: 'candidate', label: "I'm Job-Seeking" },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function QuickInquiryForm() {
  const [tab, setTab] = useState<TabId>('employer');

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
      <div
        role="tablist"
        aria-label="Quick inquiry type"
        className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1"
      >
        {TABS.map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              'rounded-lg px-4 py-2.5 text-sm font-semibold transition',
              tab === item.id
                ? 'bg-primary text-primary-foreground shadow-soft'
                : 'text-primary/70 hover:text-primary',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'employer' ? (
        <LeadForm
          key="employer"
          schema={employerLeadSchema}
          hiddenValues={{ type: 'employer', source: 'home-quick-inquiry' }}
          onSubmit={submitLead}
          submitLabel="Send Requirement"
          submittingLabel="Sending requirement…"
          successTitle="Requirement received"
          successBody="A recruiter will call you within 1 business hour."
          fields={[
            {
              name: 'company',
              label: 'Company',
              placeholder: 'Acme Retail Pvt Ltd',
              required: true,
            },
            { name: 'name', label: 'Your name', placeholder: 'Riya Sharma', required: true },
            {
              name: 'phone',
              label: 'Phone',
              type: 'tel',
              placeholder: '98605 00768',
              required: true,
            },
            {
              name: 'email',
              label: 'Work email',
              type: 'email',
              placeholder: 'you@company.com',
              required: true,
            },
            { name: 'role', label: 'Role to hire', placeholder: 'Store Manager', required: true },
            {
              name: 'openings',
              label: 'Openings',
              type: 'number',
              placeholder: '5',
              required: true,
            },
            {
              name: 'brief',
              label: 'Brief',
              type: 'textarea',
              placeholder: 'Cities, salary band, joining timeline…',
              rows: 3,
            },
          ]}
        />
      ) : (
        <LeadForm
          key="candidate"
          schema={candidateLeadSchema}
          hiddenValues={{ type: 'candidate', source: 'home-quick-inquiry' }}
          onSubmit={submitLead}
          submitLabel="Submit Details"
          submittingLabel="Submitting details…"
          successTitle="Profile received"
          successBody="We will reach out on WhatsApp with matching roles. No candidate fees, ever."
          fields={[
            { name: 'name', label: 'Full name', placeholder: 'Arjun Mehta', required: true },
            {
              name: 'phone',
              label: 'Phone',
              type: 'tel',
              placeholder: '98200 11223',
              required: true,
            },
            {
              name: 'email',
              label: 'Email',
              type: 'email',
              placeholder: 'you@example.com',
              required: true,
            },
            {
              name: 'role',
              label: 'Preferred role',
              placeholder: 'QA Engineer',
              required: true,
            },
            {
              name: 'experience',
              label: 'Experience (years)',
              type: 'number',
              placeholder: '4',
              required: true,
            },
            {
              name: 'skills',
              label: 'Key skills',
              placeholder: 'Playwright, Selenium, API testing',
            },
            {
              name: 'message',
              label: 'Anything else?',
              type: 'textarea',
              placeholder: 'Preferred cities, notice period…',
              rows: 3,
            },
          ]}
        />
      )}
    </div>
  );
}
