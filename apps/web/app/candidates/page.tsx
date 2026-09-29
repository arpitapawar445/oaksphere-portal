import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import { Accordion } from '@/components/accordion';
import { CandidateForm } from '@/components/forms/candidate-form';
import { JobCard } from '@/components/job-card';
import { Badge, EmptyState, Section, SectionHeading } from '@/components/ui';
import { getFaqs, getJobs } from '@/lib/content';
import { whatsappLink } from '@/lib/format';
import { CANDIDATE_HELPERS, getSettings } from '@/lib/site';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Find Jobs & Submit Resume',
  description:
    'Upload your resume once and get matched against live roles across 25+ Indian cities. ' +
    'Free for candidates — we are paid by employers.',
};

export default async function CandidatesPage() {
  const [settings, jobs, faqs] = await Promise.all([
    getSettings(),
    getJobs({ limit: '3', sort: 'newest' }),
    getFaqs('candidate'),
  ]);

  return (
    <>
      <section className="bg-gradient-hero py-16 text-white sm:py-20">
        <div className="container grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <Badge tone="cta" className="bg-white/10 text-cta">
              For candidates
            </Badge>
            <h1 className="mt-5 text-balance text-3xl font-extrabold sm:text-4xl">
              Free for you. Always.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Upload your resume once and we match you against live roles across{' '}
              {settings.stats.cities ?? '18'} cities and 12 industries. No charges, no paid
              shortlists, no “registration fee”.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#submit" className="btn-cta">
                Submit your resume
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/15"
              >
                Browse jobs
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/75">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-cta" />
                Never charge candidates
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={16} className="text-success" />
                Reply within 1 business hour
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cta">
              What we do with your profile
            </p>
            <ol className="mt-5 space-y-4 text-sm text-white/85">
              {[
                'A recruiter reviews your resume within one working day',
                'You get a WhatsApp message with roles that actually match',
                'We brief you before every interview and share feedback after',
                'We negotiate the offer with you — never behind your back',
              ].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="font-display font-extrabold text-cta">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHeading
              align="left"
              eyebrow="How we help"
              title="Four ways we move your search forward"
              subtitle="Everything below is free. We are paid by the employer who hires you."
            />
            <div className="mt-8 space-y-5">
              {CANDIDATE_HELPERS.map((helper) => (
                <div key={helper.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-extrabold text-primary">
                    {helper.title.charAt(0)}
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold">{helper.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{helper.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <a
              href={whatsappLink(
                settings.whatsapp,
                'Hi OAKsphere, please add me to your WhatsApp job updates.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp mt-8"
            >
              <MessageCircle size={18} />
              Get job updates on WhatsApp
            </a>
          </div>

          <div id="submit" className="scroll-mt-24">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
              <h2 className="font-display text-2xl font-extrabold">Submit your details</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Attach your resume (PDF, DOC or DOCX, up to 5MB) and we prefill the form
                from it — verify and submit. One profile is enough — we match you against
                every role that fits.
              </p>
              <div className="mt-6">
                <CandidateForm />
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Live now"
          title="Roles open this week"
          subtitle="Apply directly from the job page — it takes under two minutes."
        />
        <div className="mt-10">
          {jobs.data.length ? (
            <div className="grid gap-5 lg:grid-cols-3">
              {jobs.data.map((job) => (
                <JobCard key={job._id} job={job} compact />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No live roles at this moment"
              body="Submit your resume anyway — most of our roles are filled from the profile bench before they are advertised."
              action={
                <Link href="#submit" className="btn-cta">
                  Submit resume
                </Link>
              }
            />
          )}
        </div>
        <div className="mt-8 flex justify-center">
          <Link href="/jobs" className="btn-outline">
            See all jobs
            <ArrowRight size={17} />
          </Link>
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="FAQ" title="Candidate questions, answered" />
        <div className="mx-auto mt-10 max-w-3xl">
          {faqs.length ? (
            <Accordion
              items={faqs.map((faq) => ({ id: faq._id, question: faq.question, answer: faq.answer }))}
            />
          ) : null}
          <div className="mt-6 rounded-xl border border-border bg-secondary p-5 text-sm text-muted-foreground">
            <p className="font-semibold text-primary">One more time, because it matters:</p>
            <p className="mt-1.5">
              OAKsphere never charges candidates. If anyone asks you for money in our name, tell us at{' '}
              {settings.email} immediately.
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
