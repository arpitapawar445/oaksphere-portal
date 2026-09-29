'use client';

import { earlyAccessLeadSchema } from '@oak/validators';
import { submitLead } from '@/lib/submissions';
import { LeadForm } from './lead-form';

export function EarlyAccessForm() {
  return (
    <LeadForm
      schema={earlyAccessLeadSchema}
      hiddenValues={{ type: 'early-access', source: 'platform-teaser' }}
      onSubmit={submitLead}
      submitLabel="Request Early Access"
      submittingLabel="Requesting access…"
      successTitle="You are on the list"
      successBody="We will email you when the OAKsphere Platform beta opens."
      columns={1}
      fields={[
        { name: 'name', label: 'Name', placeholder: 'Vikram Rao', required: true },
        { name: 'email', label: 'Work email', type: 'email', placeholder: 'you@company.com', required: true },
        { name: 'company', label: 'Company', placeholder: 'Optional' },
        {
          name: 'interest',
          label: 'Most interested in',
          placeholder: 'AI matching, WhatsApp bot, analytics…',
        },
      ]}
    />
  );
}
