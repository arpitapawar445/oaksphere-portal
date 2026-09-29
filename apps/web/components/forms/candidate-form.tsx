'use client';

import { candidateApplicationSchema } from '@oak/validators';
import { submitCandidateProfile } from '@/lib/submissions';
import { LeadForm } from './lead-form';

export function CandidateForm() {
  return (
    <LeadForm
      schema={candidateApplicationSchema}
      hiddenValues={{ source: 'candidates-page' }}
      onSubmit={submitCandidateProfile}
      submitLabel="Submit Details"
      submittingLabel="Uploading profile…"
      successTitle="Profile submitted"
      successBody="Our talent team will review it and reach out on WhatsApp with matching roles."
      fileField={{
        name: 'resume',
        label: 'Resume',
        required: true,
        hint: 'PDF, DOC or DOCX up to 5MB. Choose your file first — we fill what we can from it. We never charge candidates any fee.',
        parseEndpoint: '/uploads/resume-parse',
      }}
      note="By submitting you agree to be contacted about relevant roles. Free for candidates, always."
      fields={[
        { name: 'fullName', label: 'Full name', placeholder: 'Kavya Reddy', required: true },
        { name: 'phone', label: 'Phone', type: 'tel', placeholder: '98450 12345', required: true },
        { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', required: true },
        {
          name: 'preferredRole',
          label: 'Preferred role',
          placeholder: 'React Developer',
          required: true,
        },
        {
          name: 'experience',
          label: 'Total experience (years)',
          type: 'number',
          placeholder: '5',
          required: true,
        },
        { name: 'currentCity', label: 'Current city', placeholder: 'Bengaluru' },
        {
          name: 'skills',
          label: 'Key skills',
          placeholder: 'React, TypeScript, Next.js',
          span: 'sm:col-span-2',
        },
        {
          name: 'message',
          label: 'Anything we should know?',
          type: 'textarea',
          rows: 3,
          placeholder: 'Notice period, preferred cities, salary expectation.',
          span: 'sm:col-span-2',
        },
      ]}
    />
  );
}
