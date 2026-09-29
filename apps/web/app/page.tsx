import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { Accordion } from '@/components/accordion';
import { ConsultationModal } from '@/components/consultation-modal';
import { EarlyAccessForm } from '@/components/forms/early-access-form';
import { QuickInquiryForm } from '@/components/forms/quick-inquiry-form';
import { Icon } from '@/components/icon';
import { JobCard } from '@/components/job-card';
import { Badge, Card, EmptyState, Section, SectionHeading, Stat } from '@/components/ui';
import { getFaqs, getJobs, getPipelineStats, getPublicContent } from '@/lib/content';
import { formatDate, telLink, whatsappLink } from '@/lib/format';
import {
  CANDIDATE_HELPERS,
  CLIENT_LOGOS,
  PROCESS_STEPS,
  USP_LIST,
  getSettings,
} from '@/lib/site';

export const revalidate = 60;

export default async function HomePage() {
  const [settings, content, jobs, pipeline, faqs] = await Promise.all([
    getSettings(),
    getPublicContent(),
    getJobs({ limit: '3', sort: 'newest' }),
    getPipelineStats(),
    getFaqs(),
  ]);

  const employerServices = content.services.filter((service) => service.audience !== 'candidate');
  const topIndustries = content.industries.slice(0, 8);

  return (
    <>
      {/* ───────────── Hero + live pipeline ───────────── */}
      <section className="relative overflow-hidden bg-gradient-hero text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(60% 60% at 80% 20%, oklch(70% 0.19 45 / .35) 0%, transparent 70%)',
          }}
        />
        <div className="container relative grid gap-12 py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-24">
          <div className="animate-fade-up">
            <Badge tone="cta" className="bg-white/10 text-cta">
              <Sparkles size={14} />
              {settings.taglines.motto ?? 'Strength of an OAK. Reach of a sphere.'}
            </Badge>

            <h1 className="mt-5 text-balance text-3xl font-extrabold leading-[1.1] sm:text-4xl lg:text-5xl">
              {settings.taglines.secondary ??
                "India's Trusted Recruitment Partner for Fast-Growing Companies"}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              {settings.taglines.primary ?? 'Connecting talent. Building teams. Powering growth.'}{' '}
              Verified shortlists in {settings.stats.shortlistSlaHours ?? '48'} hours, an average
              time-to-hire of {settings.stats.avgTimeToHire ?? '21 days'}, and{' '}
              {settings.stats.activeCandidates ?? '8,500+'} active candidates.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/employers" className="btn-cta">
                Hire Talent
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/candidates"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                Find Jobs / Submit Resume
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/75">
              <a href={telLink(settings.sitePhone)} className="inline-flex items-center gap-2 hover:text-cta">
                <Phone size={16} className="text-cta" />
                {settings.sitePhone}
              </a>
              <a
                href={whatsappLink(settings.whatsapp, 'Hi OAKsphere, I would like to hire.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-cta"
              >
                <MessageCircle size={16} className="text-whatsapp" />
                WhatsApp
              </a>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-cta" />
                No candidate fees
              </span>
            </div>
          </div>

          {/* 4.2 live hiring pipeline — real data, never mocked */}
          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-6 backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cta">
                  Live hiring pipeline
                </p>
                <p className="mt-1 text-sm text-white/70">
                  Updated from the jobs board, not a screenshot.
                </p>
              </div>
              <span className="flex items-center gap-2 rounded-full bg-success/20 px-3 py-1 text-xs font-semibold text-white">
                <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
                Live
              </span>
            </div>

            <ul className="mt-5 space-y-3">
              {jobs.data.length ? (
                jobs.data.map((job) => (
                  <li key={job._id}>
                    <Link
                      href={`/jobs/${job.slug}`}
                      className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 transition hover:border-cta/60 hover:bg-white/10"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{job.title}</span>
                        <span className="mt-0.5 block text-xs text-white/60">
                          {job.city} · {job.industry} · {job.openings} opening
                          {job.openings === 1 ? '' : 's'}
                        </span>
                      </span>
                      <ArrowRight size={16} className="shrink-0 text-cta" />
                    </Link>
                  </li>
                ))
              ) : (
                <li className="rounded-xl border border-white/10 bg-white/5 px-4 py-6 text-center text-sm text-white/70">
                  New roles are being posted right now. Share your resume to get shortlisted early.
                </li>
              )}
            </ul>

            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center">
              <div>
                <dt className="text-xs text-white/60">Open roles</dt>
                <dd className="font-display text-xl font-extrabold text-cta">
                  {pipeline?.published ?? jobs.total}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/60">Openings</dt>
                <dd className="font-display text-xl font-extrabold text-cta">
                  {pipeline?.openPositions ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/60">Added this week</dt>
                <dd className="font-display text-xl font-extrabold text-cta">
                  {pipeline?.addedThisWeek ?? '—'}
                </dd>
              </div>
            </dl>

            <Link
              href="/jobs"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/20"
            >
              See all open roles
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* 4.3 stats band */}
        <div className="border-t border-white/10 bg-black/20">
          <div className="container grid grid-cols-2 gap-6 py-8 sm:grid-cols-3 lg:grid-cols-5">
            <Stat value={settings.stats.activeCandidates ?? '8,500+'} label="Active candidates" />
            <Stat value={settings.stats.rolesClosed ?? '320+'} label="Roles closed" />
            <Stat value={settings.stats.hiringPartners ?? '85+'} label="Hiring partners" />
            <Stat value={settings.stats.cities ?? '18'} label="Cities served" />
            <Stat value={settings.stats.avgTimeToHire ?? '21 days'} label="Avg. time to hire" />
          </div>
        </div>
      </section>

      {/* ───────────── 4.4 client logos ───────────── */}
      <div className="border-b border-border bg-secondary py-7">
        <p className="container mb-5 text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Trusted by hiring teams at
        </p>
        <div className="relative overflow-hidden">
          <ul className="flex w-max animate-marquee items-center gap-10 px-5">
            {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((logo, index) => (
              <li
                key={`${logo}-${index}`}
                className="whitespace-nowrap font-display text-lg font-bold text-primary/45"
              >
                {logo}
              </li>
            ))}
          </ul>
        </div>
        <p className="container mt-5 text-center text-sm text-muted-foreground">
          +200 more companies hiring through OAKsphere
        </p>
      </div>

      {/* ───────────── 4.5 employer services ───────────── */}
      <Section>
        <SectionHeading
          eyebrow="For employers"
          title="Six ways we take hiring off your plate"
          subtitle="Every mandate gets a named recruiter, a calibrated brief and a documented shortlist. Pick the motion that matches your hiring plan."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(employerServices.length
            ? employerServices.slice(0, 6)
            : [
                { _id: '1', slug: '#', title: 'Permanent Staffing', shortDesc: 'Full-time hires with reference checks.', icon: 'users' },
                { _id: '2', slug: '#', title: 'Bulk Hiring (100+)', shortDesc: 'Drive-based mass hiring.', icon: 'layers' },
                { _id: '3', slug: '#', title: 'Contract Staffing', shortDesc: 'Flexible manpower, payroll handled by us.', icon: 'calendar' },
                { _id: '4', slug: '#', title: 'Executive Search', shortDesc: 'Confidential CXO mandates.', icon: 'crown' },
                { _id: '5', slug: '#', title: 'Payroll & Compliance', shortDesc: 'Statutory filings under one invoice.', icon: 'receipt' },
                { _id: '6', slug: '#', title: 'Campus Hiring', shortDesc: 'Tier-1/2/3 fresher drives.', icon: 'graduation-cap' },
              ]
          ).map((service) => (
            <Card key={service._id}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                <Icon name={service.icon} />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">{service.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {service.shortDesc}
              </p>
              <Link
                href={service.slug === '#' ? '/services' : `/services/${service.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-cta transition hover:gap-2.5"
              >
                Learn more
                <ArrowRight size={15} />
              </Link>
            </Card>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link href="/services" className="btn-outline">
            All services
            <ArrowRight size={17} />
          </Link>
        </div>
      </Section>

      {/* ───────────── 4.6 candidate helpers ───────────── */}
      <Section muted>
        <SectionHeading
          eyebrow="For candidates"
          title="Free for you, always"
          subtitle="We are paid by employers. You get verified roles, interview prep and salary guidance at zero cost."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CANDIDATE_HELPERS.map((helper) => (
            <Card key={helper.title} className="flex h-full flex-col">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-cta">
                <Icon name={helper.icon} />
              </span>
              <h3 className="mt-4 font-display text-base font-bold">{helper.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{helper.body}</p>
              {helper.href === 'whatsapp' ? (
                <a
                  href={whatsappLink(
                    settings.whatsapp,
                    'Hi OAKsphere, please add me to your WhatsApp job updates.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto pt-4 text-sm font-semibold text-[#1da851]"
                >
                  {helper.cta} →
                </a>
              ) : (
                <Link href={helper.href} className="mt-auto pt-4 text-sm font-semibold text-cta">
                  {helper.cta} →
                </Link>
              )}
            </Card>
          ))}
        </div>
      </Section>

      {/* ───────────── 4.7 industries ───────────── */}
      <Section>
        <SectionHeading
          eyebrow="Industries"
          title="Sector specialists, not generalists"
          subtitle="Dedicated pods per sector mean we already know the roles, the skills that matter and the salary bands that close."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(topIndustries.length
            ? topIndustries
            : [
                { _id: '1', slug: '#', title: 'IT', jobCountLabel: '4,800+', desc: 'Product, services and GCC hiring.' },
                { _id: '2', slug: '#', title: 'BPO', jobCountLabel: '3,200+', desc: 'Voice, chat and back-office staffing.' },
                { _id: '3', slug: '#', title: 'BFSI', jobCountLabel: '1,650+', desc: 'Banking, lending and fintech roles.' },
                { _id: '4', slug: '#', title: 'Healthcare', jobCountLabel: '1,140+', desc: 'Nursing and paramedical staffing.' },
                { _id: '5', slug: '#', title: 'Logistics', jobCountLabel: '2,200+', desc: 'Warehouse and supply-chain talent.' },
                { _id: '6', slug: '#', title: 'Retail', jobCountLabel: '1,560+', desc: 'Store operations and retail leadership.' },
                { _id: '7', slug: '#', title: 'Manufacturing', jobCountLabel: '1,980+', desc: 'Plant, quality and maintenance roles.' },
                { _id: '8', slug: '#', title: 'Hospitality', jobCountLabel: '920+', desc: 'Hotels, QSR and facility management.' },
              ]
          ).map((industry) => (
            <Link
              key={industry._id}
              href={industry.slug === '#' ? '/industries' : `/industries/${industry.slug}`}
              className="card-surface flex flex-col p-5"
            >
              <span className="font-display text-base font-bold">{industry.title}</span>
              <span className="mt-1 text-xs font-semibold uppercase tracking-wide text-cta">
                {industry.jobCountLabel} placements
              </span>
              <span className="mt-2 text-sm text-muted-foreground">{industry.desc}</span>
            </Link>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link href="/industries" className="btn-outline">
            All 12 industries
            <ArrowRight size={17} />
          </Link>
        </div>
      </Section>

      {/* ───────────── 4.8 process ───────────── */}
      <Section muted>
        <SectionHeading
          eyebrow="How it works"
          title="Five steps, one owner per mandate"
          subtitle="No hand-offs into a black hole. The recruiter who takes your brief owns it until the candidate joins."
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

      {/* ───────────── 4.9 why OAKsphere ───────────── */}
      <Section>
        <SectionHeading
          eyebrow="Why OAKsphere"
          title="Recruitment that behaves like an operations partner"
          subtitle="Fewer profiles, better calibration, and reporting you can take to your leadership meeting."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {USP_LIST.map((usp) => (
            <div key={usp.title} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon name={usp.icon} />
              </span>
              <div>
                <h3 className="font-display text-base font-bold">{usp.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{usp.body}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ───────────── 4.10 quick inquiry ───────────── */}
      <Section id="quick-inquiry" muted>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Quick inquiry"
              title="Tell us what you need — a human replies in one business hour"
              subtitle="One form for both sides of the market. Hiring? We call with a shortlist plan. Job-seeking? We call with matching roles."
            />
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              {[
                `First verified shortlist in ${settings.stats.shortlistSlaHours ?? '48'} hours`,
                `Average close in ${settings.stats.avgTimeToHire ?? '21 days'}`,
                'No candidate charges, no hidden retainers',
                'Follow-up on WhatsApp, phone or email — your choice',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-success" />
                  {line}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <ConsultationModal label="Request a callback" />
              <a
                href={whatsappLink(settings.whatsapp, 'Hi OAKsphere, I have a hiring requirement.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                <MessageCircle size={18} />
                WhatsApp us
              </a>
            </div>
          </div>

          <QuickInquiryForm />
        </div>
      </Section>

      {/* ───────────── 4.11 testimonials + case study ───────────── */}
      <Section>
        <SectionHeading
          eyebrow="Client outcomes"
          title="What hiring teams say after the first mandate"
        />
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {content.testimonials.length ? (
            content.testimonials.slice(0, 3).map((testimonial) => (
              <Card key={testimonial._id} className="flex h-full flex-col">
                <div className="flex gap-1 text-cta" aria-label={`${testimonial.rating} out of 5`}>
                  {Array.from({ length: testimonial.rating }).map((_, index) => (
                    <Star key={index} size={15} fill="currentColor" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                  “{testimonial.quote}”
                </blockquote>
                <footer className="mt-5 border-t border-border pt-4 text-sm">
                  <p className="font-semibold text-primary">{testimonial.authorRole}</p>
                  <p className="text-muted-foreground">{testimonial.company}</p>
                </footer>
              </Card>
            ))
          ) : (
            <div className="lg:col-span-3">
              <EmptyState
                title="Client stories are loading"
                body="Testimonials are served from the API. Start the backend to see them here."
              />
            </div>
          )}
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl bg-gradient-hero p-8 text-white sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <Badge tone="cta" className="bg-white/10 text-cta">
                <BadgeCheck size={14} />
                Case study
              </Badge>
              <h3 className="mt-4 text-balance text-2xl font-extrabold sm:text-3xl">
                {settings.caseStudy.title ?? 'Scaling a 3-city hiring drive in under a month'}
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
                {settings.caseStudy.body}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-5 sm:grid-cols-4 lg:grid-cols-2">
              <CaseMetric value={settings.caseStudy.roles ?? '120'} label="Roles closed" />
              <CaseMetric value={settings.caseStudy.days ?? '21'} label="Days to close" />
              <CaseMetric value={settings.caseStudy.cities ?? '3'} label="Cities covered" />
              <CaseMetric value={settings.caseStudy.joiningRatio ?? '94%'} label="Joining ratio" />
            </dl>
          </div>
        </div>
      </Section>

      {/* ───────────── 4.12 platform teaser ───────────── */}
      <Section muted>
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <Badge tone="primary">
              <Sparkles size={14} />
              OAKsphere Platform · Coming 2026
            </Badge>
            <h2 className="mt-4 text-balance text-2xl font-extrabold sm:text-3xl">
              An AI-native hiring OS — built on six years of recruitment data
            </h2>
            <p className="mt-4 text-muted-foreground">
              The same recruiters, now with software. Join the beta and help shape what ships first.
            </p>
            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {[
                { title: 'AI matching', body: 'Rank candidates against a calibrated brief in seconds.' },
                { title: 'WhatsApp bot', body: 'Screen, schedule and follow up without leaving chat.' },
                { title: 'JD generator', body: 'Benchmarked job descriptions from your intake call.' },
                { title: '1-click BGV', body: 'Education, employment and address checks on demand.' },
                { title: 'Hiring analytics', body: 'Funnel, source and time-to-hire dashboards.' },
                { title: 'ATS + CRM', body: 'One pipeline for roles, candidates and clients.' },
              ].map((feature) => (
                <li key={feature.title} className="rounded-xl border border-border bg-card p-4">
                  <p className="font-display text-sm font-bold">{feature.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{feature.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h3 className="font-display text-lg font-extrabold">Request early access</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Six beta seats left for the first cohort.
            </p>
            <div className="mt-5">
              <EarlyAccessForm />
            </div>
          </div>
        </div>
      </Section>

      {/* ───────────── 4.13 FAQ ───────────── */}
      <Section>
        <SectionHeading
          eyebrow="FAQ"
          title="Questions we get before the first call"
          subtitle="Still unsure? Call or WhatsApp us — a recruiter, not a bot, answers."
        />
        <div className="mx-auto mt-10 max-w-3xl">
          {faqs.length ? (
            <Accordion
              items={faqs.map((faq) => ({ id: faq._id, question: faq.question, answer: faq.answer }))}
            />
          ) : (
            <EmptyState
              title="FAQs are loading"
              body="Frequently asked questions are served from the API. Start the backend to see them here."
            />
          )}
        </div>
      </Section>

      {/* ───────────── 4.15 insights ───────────── */}
      {content.insights.length ? (
        <Section muted>
          <SectionHeading
            eyebrow="Insights"
            title="Hiring playbooks from live mandates"
            subtitle="What we learn closing 300+ roles a year, written for hiring managers."
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {content.insights.slice(0, 3).map((insight) => (
              <Card key={insight._id} as="article" className="flex h-full flex-col">
                <Badge tone="outline">{insight.tag || 'Insight'}</Badge>
                <h3 className="mt-4 font-display text-lg font-bold leading-snug">
                  <Link href={`/insights/${insight.slug}`} className="transition hover:text-cta">
                    {insight.title}
                  </Link>
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {insight.excerpt}
                </p>
                <p className="mt-4 text-xs text-muted-foreground">
                  {formatDate(insight.publishedAt)} · {insight.readMinutes} min read
                </p>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      {/* ───────────── 4.14 urgent strip + 4.16 final CTA ───────────── */}
      <Section>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-cta/40 bg-cta/10 p-7">
            <Badge tone="cta">Urgent requirement?</Badge>
            <h2 className="mt-4 font-display text-2xl font-extrabold">
              Need candidates in the next 48 hours?
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Send us the brief now. We start sourcing the same working day and share a screened
              shortlist within 48 hours — no retainer required to start.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/employers" className="btn-cta">
                Post a requirement
              </Link>
              <a href={telLink(settings.sitePhone)} className="btn-outline">
                <Phone size={17} />
                {settings.sitePhone}
              </a>
            </div>
          </div>

          <div className="rounded-2xl bg-primary p-7 text-primary-foreground">
            <Badge tone="cta" className="bg-white/10 text-cta">
              For candidates
            </Badge>
            <h2 className="mt-4 font-display text-2xl font-extrabold">
              Your next role, matched by a human
            </h2>
            <p className="mt-3 text-sm text-white/80">
              Upload your resume once. We match you against live roles across 25+ cities and 12
              industries — and never charge you a rupee.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/candidates" className="btn-cta">
                Submit resume
              </Link>
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/15"
              >
                Browse jobs
              </Link>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

function CaseMetric({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/5 p-4">
      <dt className="text-xs text-white/65">{label}</dt>
      <dd className="font-display text-2xl font-extrabold text-cta">{value}</dd>
    </div>
  );
}
