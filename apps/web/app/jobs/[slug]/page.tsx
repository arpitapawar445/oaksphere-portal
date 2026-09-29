import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CheckCircle2,
  IndianRupee,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import { ApplyDialog } from '@/components/apply-dialog';
import { JobCard } from '@/components/job-card';
import { Badge, Card, Section } from '@/components/ui';
import { getJob, getJobs } from '@/lib/content';
import { formatExperience, formatSalary, postedLabel, telLink, titleCase, whatsappLink } from '@/lib/format';
import { getSettings } from '@/lib/site';

export const revalidate = 30;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const job = await getJob(params.slug);
  if (!job) return { title: 'Role not found' };
  return {
    title: `${job.title} — ${job.city}`,
    description: job.description.slice(0, 155),
  };
}

export default async function JobDetailPage({ params }: { params: { slug: string } }) {
  const job = await getJob(params.slug);
  if (!job) notFound();

  const [settings, similar] = await Promise.all([
    getSettings(),
    getJobs({ industry: job.industry, limit: '3', sort: 'newest' }),
  ]);

  const otherRoles = similar.data.filter((item) => item.slug !== job.slug).slice(0, 2);

  return (
    <>
      <section className="border-b border-border bg-secondary py-10">
        <div className="container">
          <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
            <Link href="/jobs" className="hover:text-cta">
              Jobs
            </Link>
            <span className="mx-2">/</span>
            <span className="text-primary">{job.title}</span>
          </nav>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="primary">{titleCase(job.industry)}</Badge>
                {job.isUrgent ? <Badge tone="cta">Urgent hire</Badge> : null}
                {job.openings > 1 ? (
                  <Badge tone="neutral">
                    <Users size={13} />
                    {job.openings} openings
                  </Badge>
                ) : null}
              </div>
              <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">{job.title}</h1>
              <p className="mt-3 text-muted-foreground">
                {job.companyType || 'Client partner'}
                {job.clientName ? ` · ${job.clientName}` : ''} · {postedLabel(job.postedAt)}
              </p>

              <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Detail icon={<MapPin size={16} />} label="Location" value={job.city} />
                <Detail
                  icon={<BriefcaseBusiness size={16} />}
                  label="Experience"
                  value={formatExperience(job.experienceMin, job.experienceMax)}
                />
                <Detail
                  icon={<IndianRupee size={16} />}
                  label="Salary"
                  value={formatSalary(job.salaryMin, job.salaryMax, job.salaryPeriod)}
                />
                <Detail
                  icon={<CalendarClock size={16} />}
                  label="Type"
                  value={titleCase(job.employmentType)}
                />
              </dl>
            </div>

            <div className="w-full max-w-xs rounded-2xl border border-border bg-card p-6 shadow-card">
              <p className="font-display text-lg font-extrabold">Interested?</p>
              <p className="mt-1 text-sm text-muted-foreground">
                One application, reviewed by a recruiter — not a keyword filter.
              </p>
              <ApplyDialog
                jobId={job._id}
                jobTitle={job.title}
                label="Apply now"
                className="btn-cta mt-4 w-full justify-center"
              />
              <a
                href={whatsappLink(
                  settings.whatsapp,
                  `Hi OAKsphere, I want to apply for ${job.title} in ${job.city}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp mt-3 w-full justify-center"
              >
                Apply on WhatsApp
              </a>
              <a href={telLink(settings.sitePhone)} className="btn-outline mt-3 w-full justify-center">
                <Phone size={16} />
                {settings.sitePhone}
              </a>
              <p className="mt-4 text-xs text-muted-foreground">
                No fees for candidates. We never charge for interview scheduling or placement.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-9">
            <div>
              <h2 className="font-display text-xl font-extrabold">About the role</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">
                {job.description}
              </p>
            </div>

            {job.responsibilities?.length ? (
              <div>
                <h2 className="font-display text-xl font-extrabold">What you will do</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
                  {job.responsibilities.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {job.skills?.length ? (
              <div>
                <h2 className="font-display text-xl font-extrabold">Skills we are screening for</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-primary"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {job.perks?.length ? (
              <div>
                <h2 className="font-display text-xl font-extrabold">Perks</h2>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {job.perks.map((perk) => (
                    <li
                      key={perk}
                      className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground"
                    >
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <Card>
              <h2 className="font-display text-base font-extrabold">Process</h2>
              <ol className="mt-3 space-y-3 text-sm text-muted-foreground">
                {[
                  'Recruiter screening call (15 minutes)',
                  'Client technical / functional round',
                  'Final round with the hiring manager',
                  'Offer and joining follow-through',
                ].map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-display text-sm font-extrabold text-cta">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </Card>

            <Card>
              <h2 className="font-display text-base font-extrabold">Status</h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Building2 size={15} className="text-cta" />
                {job.applicationCount} application{job.applicationCount === 1 ? '' : 's'} so far
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{job.viewCount} views</p>
              <p className="mt-3 rounded-lg bg-secondary px-3 py-2 text-xs font-semibold text-primary">
                Shortlisted candidates are contacted within {settings.stats.shortlistSlaHours ?? '48'}{' '}
                hours
              </p>
            </Card>
          </aside>
        </div>
      </Section>

      {otherRoles.length ? (
        <Section muted>
          <h2 className="font-display text-2xl font-extrabold">
            More {titleCase(job.industry)} roles
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {otherRoles.map((role) => (
              <JobCard key={role._id} job={role} />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <span className="text-cta">{icon}</span>
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold text-primary">{value}</dd>
    </div>
  );
}
