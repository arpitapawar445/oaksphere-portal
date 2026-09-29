'use client';

import { employerEnquirySchema } from '@oak/validators';
import { submitEmployerEnquiry } from '@/lib/submissions';
import { LeadForm } from './lead-form';

const SERVICE_OPTIONS = [
  'Permanent Staffing',
  'Contract Staffing',
  'Bulk Hiring (100+)',
  'Campus Hiring',
  'Executive Search (CXO)',
  'Payroll & Compliance',
  'Remote & Hybrid Hiring',
  'Gig & Flexi Staffing',
  'Walk-in Drives',
  'Not sure yet',
] as const;

export function EmployerForm({ defaultRole = '' }: { defaultRole?: string }) {
  return (
    <LeadForm
      schema={employerEnquirySchema}
      hiddenValues={{ source: 'employers-page' }}
      onSubmit={submitEmployerEnquiry}
      submitLabel="Send Requirement"
      submittingLabel="Sending requirement…"
      successTitle="Requirement received"
      successBody="A recruiter will call you within 1 business hour and you will have a verified shortlist in 48 hours."
      note="We reply within 1 business hour on working days. No obligation, no retainer."
      fields={[
        { name: 'company', label: 'Company name', placeholder: 'Acme Retail Pvt Ltd', required: true },
        { name: 'contactName', label: 'Contact person', placeholder: 'Riya Sharma', required: true },
        { name: 'email', label: 'Work email', type: 'email', placeholder: 'you@company.com', required: true },
        { name: 'phone', label: 'Phone', type: 'tel', placeholder: '98605 00768', required: true },
        { name: 'jobTitle', label: 'Role to hire', placeholder: 'Store Manager', required: true },
        { name: 'openings', label: 'Number of openings', type: 'number', placeholder: '5', required: true },
        { name: 'location', label: 'Location / city', placeholder: 'Pune', hint: 'Add multiple cities if needed' },
        {
          name: 'serviceType',
          label: 'Service needed',
          type: 'select',
          placeholder: 'Select a service',
          options: SERVICE_OPTIONS,
        },
        {
          name: 'message',
          label: 'Requirement brief',
          type: 'textarea',
          rows: 4,
          placeholder:
            'Salary band, shift pattern, must-have skills, interview panel availability and target joining date.',
          span: 'sm:col-span-2',
        },
      ]}
    />
  );
}
