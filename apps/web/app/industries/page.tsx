import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { EmptyState, Section, SectionHeading } from '@/components/ui';
import { getIndustries } from '@/lib/content';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Industries We Hire For',
  description:
    'Sector specialists across IT, BPO, BFSI, healthcare, pharma, logistics, retail, manufacturing, ' +
    'aviation, hospitality, sales & marketing and EdTech.',
};

export default async function IndustriesPage() {
  const industries = await getIndustries();
  const totalPlacements = industries.reduce(
    (sum, industry) => sum + (Number(industry.jobCount) || 0),
    0,
  );

  return (
    <>
      <section className="bg-gradient-hero py-16 text-white sm:py-20">
        <div className="container max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cta">Industries</p>
          <h1 className="mt-4 text-balance text-3xl font-extrabold sm:text-4xl">
            Twelve sectors, dedicated sourcing pods
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
            {totalPlacements
              ? `${totalPlacements.toLocaleString('en-IN')}+ placements logged across our sector pods.`
              : 'Sector pods that already know the roles, the skills and the salary bands that close.'}{' '}
            Each pod keeps its own candidate bench, so a requirement rarely starts from zero.
          </p>
        </div>
      </section>

      <Section>
        {industries.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry) => (
              <Link
                key={industry._id}
                href={`/industries/${industry.slug}`}
                className="card-surface flex h-full flex-col p-6"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-display text-lg font-bold">{industry.title}</h2>
                  <span className="text-xs font-bold uppercase tracking-wide text-cta">
                    {industry.jobCountLabel}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{industry.desc}</p>
                {industry.rolesHired?.length ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {industry.rolesHired.slice(0, 3).map((role) => (
                      <li
                        key={role}
                        className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary"
                      >
                        {role}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-cta">
                  See roles & skills
                  <ArrowRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Industries are loading"
            body="Industry data comes from the API. Start the backend to see the sector grid."
            action={
              <Link href="/jobs" className="btn-cta">
                Browse all jobs
              </Link>
            }
          />
        )}
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Don't see your sector?"
          title="We hire in 50+ sub-sectors"
          subtitle="Tell us the role and we will confirm within a day whether we have a bench for it."
        />
        <div className="mt-8 flex justify-center">
          <Link href="/employers" className="btn-cta">
            Share a requirement
          </Link>
        </div>
      </Section>
    </>
  );
}
