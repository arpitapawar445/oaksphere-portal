import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { Accordion } from '@/components/accordion';
import { EmployerForm } from '@/components/forms/employer-form';
import { Badge, Card, Section, SectionHeading } from '@/components/ui';
import { getFaqs, getIndustries, getPublicContent } from '@/lib/content';
import { telLink, whatsappLink } from '@/lib/format';
import { EMPLOYER_CHECKLIST, PROCESS_STEPS, getSettings } from '@/lib/site';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Hire Talent',
  description:
    'Submit a hiring requirement and receive a verified shortlist within 48 hours. Permanent, ' +
    'contract, bulk, campus, executive and payroll hiring across 25+ Indian cities.',
};

export default async function EmployersPage() {
  const [settings, content, faqs, industries] = await Promise.all([
    getSettings(),
    getPublicContent(),
    getFaqs('employer'),
    getIndustries(),
  ]);

  return (
    <>
      <section className="bg-gradient-hero py-16 text-white sm:py-20">
        <div className="container grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <Badge tone="cta" className="bg-white/10 text-cta">
              For employers
            </Badge>
            <h1 className="mt-5 text-balance text-3xl font-extrabold sm:text-4xl">
              A verified shortlist in {settings.stats.shortlistSlaHours ?? '48'} hours
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Share the requirement once. You get a calibrated brief, pre-screened profiles and a
              named recruiter who owns the mandate until the candidate joins.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#requirement" className="btn-cta">
                Send your requirement
                <ArrowRight size={18} />
              </Link>
              <a
                href={whatsappLink(settings.whatsapp, 'Hi OAKsphere, I have a hiring requirement.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/15"
              >
                <MessageCircle size={18} />
                WhatsApp us
              </a>
            </div>
            <a
              href={telLink(settings.sitePhone)}
              className="mt-5 inline-flex items-center gap-2 text-sm text-white/75 hover:text-cta"
            >
              <Phone size={16} className="text-cta" />
              {settings.sitePhone}
            </a>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cta">
              What happens after you submit
            </p>
            <ol className="mt-5 space-y-4">
              {[
                'A recruiter calls within 1 business hour to calibrate the brief',
                'Verified shortlist delivered within 48 hours',
                'Interviews scheduled, briefed and debriefed by us',
                'Offer negotiation and joining follow-through',
              ].map((step, index) => (
                <li key={step} className="flex gap-3 text-sm text-white/85">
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
              eyebrow="Be ready to move fast"
              title="Four things that make a shortlist convert"
              subtitle="You do not need all four on day one, but the mandates that close in 21 days usually have them."
            />
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              {EMPLOYER_CHECKLIST.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-xl border border-border bg-secondary p-5">
              <p className="font-display text-sm font-bold text-primary">
                Hiring for {industries.length || 12} sectors
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {industries
                  .slice(0, 8)
                  .map((industry) => industry.title)
                  .join(' · ') || 'IT · BPO · BFSI · Healthcare · Logistics · Retail'}
              </p>
            </div>
          </div>

          <div id="requirement" className="scroll-mt-24">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
              <h2 className="font-display text-2xl font-extrabold">Send your requirement</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Fields marked * are required. Every submission is logged and answered by a human
                within one business hour.
              </p>
              <div className="mt-6">
                <EmployerForm />
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Our process"
          title="Five steps with one accountable owner"
          subtitle="No account-manager hand-offs, no shared inboxes."
        />
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STEPS.map((item) => (
            <li key={item.step} className="rounded-xl border border-border bg-card p-5 shadow-soft">
              <span className="font-display text-2xl font-extrabold text-cta">{item.step}</span>
              <h3 className="mt-3 font-display text-base font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      {content.services.length ? (
        <Section>
          <SectionHeading
            eyebrow="Engagement models"
            title="Pick the model that matches your plan"
            subtitle="Most clients start with one permanent role and add contract or bulk capacity within two quarters."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {content.services.slice(0, 6).map((service) => (
              <Card key={service._id}>
                <h3 className="font-display text-base font-bold">{service.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{service.shortDesc}</p>
                <Link
                  href={`/services/${service.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-cta"
                >
                  Details
                  <ArrowRight size={15} />
                </Link>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      <Section muted>
        <SectionHeading eyebrow="FAQ" title="Employer questions, answered" />
        <div className="mx-auto mt-10 max-w-3xl">
          {faqs.length ? (
            <Accordion
              items={faqs.map((faq) => ({ id: faq._id, question: faq.question, answer: faq.answer }))}
            />
          ) : (
            <p className="text-center text-sm text-muted-foreground">
              FAQs load from the API. Call {settings.sitePhone} and we will answer directly.
            </p>
          )}
        </div>
      </Section>
    </>
  );
}
