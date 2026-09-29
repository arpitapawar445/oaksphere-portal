import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { ConsultationModal } from '@/components/consultation-modal';
import { JobCard } from '@/components/job-card';
import { EmptyState, Section, SectionHeading } from '@/components/ui';
import { getIndustries, getIndustry } from '@/lib/content';

export const revalidate = 120;

export async function generateStaticParams() {
  const industries = await getIndustries();
  return industries.map((industry) => ({ slug: industry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const detail = await getIndustry(params.slug);
  if (!detail) return { title: 'Industry not found' };
  return {
    title: `${detail.industry.title} Recruitment`,
    description: detail.industry.desc,
  };
}

export default async function IndustryDetailPage({ params }: { params: { slug: string } }) {
  const detail = await getIndustry(params.slug);
  if (!detail) notFound();

  const { industry, jobs, totalJobs } = detail;

  return (
    <>
      <section className="bg-gradient-hero py-14 text-white sm:py-20">
        <div className="container max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-xs text-white/60">
            <Link href="/industries" className="hover:text-cta">
              Industries
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white/85">{industry.title}</span>
          </nav>
          <h1 className="mt-5 text-balance text-3xl font-extrabold sm:text-4xl">
            {industry.title} hiring
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">{industry.desc}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <span className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold">
              {industry.jobCountLabel} placements logged
            </span>
            <span className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold">
              {totalJobs} live {totalJobs === 1 ? 'role' : 'roles'} now
            </span>
            <ConsultationModal
              variant="outline"
              className="border-white/25 bg-white/5 text-white hover:bg-white/15 hover:text-white"
            />
          </div>
        </div>
      </section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-8">
            {industry.longDesc ? (
              <div>
                <h2 className="font-display text-xl font-extrabold">Inside the sector</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {industry.longDesc}
                </p>
              </div>
            ) : null}

            {industry.rolesHired?.length ? (
              <div>
                <h2 className="font-display text-xl font-extrabold">Roles we hire</h2>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {industry.rolesHired.map((role) => (
                    <li key={role} className="flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" />
                      {role}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {industry.skills?.length ? (
              <div>
                <h2 className="font-display text-xl font-extrabold">Skills in demand</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {industry.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-primary"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="rounded-xl border border-border bg-secondary p-5">
              <p className="text-sm font-semibold text-primary">Need a bench, not a job ad?</p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                We keep a pre-screened {industry.title} bench. Tell us the profile and we will share
                profiles within 48 hours.
              </p>
              <Link href="/employers" className="btn-cta mt-4 px-5 py-2.5 text-sm">
                Share a requirement
              </Link>
            </div>
          </div>

          <div>
            <SectionHeading
              align="left"
              eyebrow="Live roles"
              title={`Open ${industry.title} positions`}
              as="h2"
            />
            <div className="mt-6 grid gap-5">
              {jobs.length ? (
                jobs.map((job) => <JobCard key={job._id} job={job} />)
              ) : (
                <EmptyState
                  title="No live roles right now"
                  body={`We hire ${industry.title} talent continuously. Submit your resume and we will match you as soon as a role opens.`}
                  action={
                    <Link href="/candidates" className="btn-cta">
                      Submit resume
                    </Link>
                  }
                />
              )}
            </div>
            {totalJobs > jobs.length ? (
              <Link
                href={`/jobs?industry=${encodeURIComponent(industry.title)}`}
                className="btn-outline mt-6"
              >
                See all {totalJobs} {industry.title} roles
              </Link>
            ) : null}
          </div>
        </div>
      </Section>
    </>
  );
}
