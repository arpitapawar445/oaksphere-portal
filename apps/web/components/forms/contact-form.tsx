'use client';

import { contactMessageSchema } from '@oak/validators';
import { submitContactMessage } from '@/lib/submissions';
import { LeadForm } from './lead-form';

export function ContactForm({ defaultCity = '', defaultSubject = '' }: { defaultCity?: string; defaultSubject?: string }) {
  return (
    <LeadForm
      schema={contactMessageSchema}
      hiddenValues={{ source: 'contact-page', ...(defaultCity ? { city: defaultCity } : {}) }}
      onSubmit={submitContactMessage}
      submitLabel="Send Message"
      submittingLabel="Sending message…"
      successTitle="Message sent"
      successBody="We will get back to you within 1 business hour on working days."
      fields={[
        { name: 'name', label: 'Your name', placeholder: 'Priya Nair', required: true },
        { name: 'phone', label: 'Phone', type: 'tel', placeholder: '97001 12233', required: true },
        { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', required: true },
        { name: 'company', label: 'Company', placeholder: 'Optional' },
        {
          name: 'city',
          label: 'City',
          placeholder: defaultCity || 'Optional',
        },
        {
          name: 'subject',
          label: 'Subject',
          placeholder: defaultSubject || 'What is this about?',
          required: true,
        },
        {
          name: 'message',
          label: 'Message',
          type: 'textarea',
          rows: 5,
          required: true,
          span: 'sm:col-span-2',
          placeholder: 'Tell us about the roles, locations and timelines you are working with.',
        },
      ]}
    />
  );
}
