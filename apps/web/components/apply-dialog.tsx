'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ApplyForm } from '@/components/forms/apply-form';

export function ApplyDialog({
  jobId,
  jobTitle,
  className,
  label = 'Apply now',
}: {
  jobId: string;
  jobTitle: string;
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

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
      <button type="button" onClick={() => setOpen(true)} className={className ?? 'btn-cta'}>
        {label}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-primary/60 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Apply for ${jobTitle}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-border bg-card p-6 shadow-elegant sm:rounded-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-extrabold">Apply for {jobTitle}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Attach your resume and we will get in touch. No candidate fees, ever.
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

            <ApplyForm jobId={jobId} jobTitle={jobTitle} onSuccess={() => setTimeout(() => setOpen(false), 1200)} />
          </div>
        </div>
      ) : null}
    </>
  );
}
