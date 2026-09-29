'use client';

import { useEffect, useState } from 'react';
import { PhoneCall, X } from 'lucide-react';
import { modalLeadSchema } from '@oak/validators';
import { submitLead } from '@/lib/submissions';
import { LeadForm } from '@/components/forms/lead-form';
import { cn } from '@/components/ui';

export function ConsultationModal({
  className,
  label = 'Request a callback',
  variant = 'outline',
}: {
  className?: string;
  label?: string;
  variant?: 'outline' | 'cta';
}) {
  const [open, setOpen] = useState(false);

  // Lock scroll and close on Escape while the dialog is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(variant === 'cta' ? 'btn-cta' : 'btn-outline', className)}
      >
        <PhoneCall size={18} />
        {label}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-primary/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Request a callback"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border bg-card p-6 shadow-elegant sm:rounded-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-extrabold">Request a callback</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Share two details and a recruiter will call you within 1 business hour.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-secondary"
              >
                <X size={18} />
              </button>
            </div>

            <LeadForm
              schema={modalLeadSchema}
              hiddenValues={{ type: 'modal', source: 'consultation-modal' }}
              onSubmit={submitLead}
              submitLabel="Request Callback"
              submittingLabel="Requesting…"
              successTitle="Callback requested"
              successBody="A recruiter will call you within 1 business hour."
              columns={1}
              onSuccess={() => setTimeout(() => setOpen(false), 900)}
              fields={[
                { name: 'name', label: 'Name', placeholder: 'Your full name', required: true },
                { name: 'phone', label: 'Phone', type: 'tel', placeholder: '98605 00768', required: true },
                { name: 'email', label: 'Email', type: 'email', placeholder: 'you@company.com', required: true },
                { name: 'company', label: 'Company', placeholder: 'Optional' },
                {
                  name: 'need',
                  label: 'What do you need?',
                  type: 'textarea',
                  rows: 3,
                  placeholder: 'Roles, cities, number of openings.',
                },
              ]}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
