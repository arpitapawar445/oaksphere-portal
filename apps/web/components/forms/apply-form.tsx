'use client';

import { jobApplicationSchema } from '@oak/validators';
import { submitJobApplication } from '@/lib/submissions';
import { LeadForm, type LeadFormProps } from './lead-form';

export function ApplyForm({
  jobId,
  jobTitle,
  onSuccess,
}: {
  jobId: string;
  jobTitle: string;
  onSuccess?: LeadFormProps['onSuccess'];
}) {
  return (
    <LeadForm
      schema={jobApplicationSchema}
      hiddenValues={{ jobId }}
      onSubmit={submitJobApplication}
      submitLabel="Apply now"
      submittingLabel="Submitting application…"
      successTitle="Application sent"
      successBody={`A recruiter will review your profile for ${jobTitle} and call you if it is a fit.`}
      onSuccess={onSuccess}
      fileField={{
        name: 'resume',
        label: 'Resume',
        hint: 'PDF, DOC or DOCX up to 5MB',
      }}
      fields={[
        { name: 'name', label: 'Full name', placeholder: 'Aditya Bhat', required: true },
        { name: 'phone', label: 'Phone', type: 'tel', placeholder: '98800 11223', required: true },
        {
          name: 'email',
          label: 'Email',
          type: 'email',
          placeholder: 'you@example.com',
          required: true,
          span: 'sm:col-span-2',
        },
        { name: 'currentCtc', label: 'Current CTC', placeholder: '₹9.5 LPA' },
        { name: 'expectedCtc', label: 'Expected CTC', placeholder: '₹13 LPA' },
        { name: 'noticePeriod', label: 'Notice period', placeholder: '30 days' },
        {
          name: 'coverNote',
          label: 'Why are you a good fit?',
          type: 'textarea',
          rows: 3,
          placeholder: 'Highlight the experience most relevant to this role.',
          span: 'sm:col-span-2',
        },
      ]}
    />
  );
}
