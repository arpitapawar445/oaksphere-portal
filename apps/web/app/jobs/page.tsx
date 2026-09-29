import type { Metadata } from 'next';
import Link from 'next/link';
import { JobCard } from '@/components/job-card';
import { JobFilters } from '@/components/job-filters';
import { EmptyState, Section } from '@/components/ui';
import { getJobFilters, getJobs } from '@/lib/content';

export const revalidate = 30;

export const metadata: Metadata = {
  title: 'Live Jobs',
  description:
    'Browse live openings across IT, BPO, BFSI, healthcare, logistics, retail and manufacturing. ' +
    'Filter by city, industry, experience and salary band.',
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

export default async function JobsPage({ searchParams }: { searchParams: SearchParams }) {
  const query = {
    q: first(searchParams.q),
    city: first(searchParams.city),
    industry: first(searchParams.industry),
    type: first(searchParams.type),
    exp: first(searchParams.exp),
    salaryMin: first(searchParams.salaryMin),
    sort: first(searchParams.sort),
    page: first(searchParams.page),
    limit: '9',
  };

  const [jobs, filters] = await Promise.all([getJobs(query), getJobFilters()]);

  const pageLink = (page: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value && key !== 'page' && key !== 'limit') params.set(key, value);
    }
    if (page > 1) params.set('page', String(page));
    const search = params.toString();
    return search ? `/jobs?${search}` : '/jobs';
  };

  return (
    <>
      <section className="border-b border-border bg-secondary py-10">
        <div className="container">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cta">Jobs board</p>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
            Roles we are closing right now
          </h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Every listing is a live mandate with a named recruiter. Apply once — if the fit is not
            right, we will match you against the rest of our book.
          </p>
        </div>
      </section>

      <Section className="pt-8">
        <div className="lg:sticky lg:top-24 lg:z-10">
          <JobFilters cities={filters.cities} industries={filters.industries} total={jobs.total} />
        </div>

        <div className="mt-8">
          {jobs.data.length ? (
            <>
              <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
                {jobs.data.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>

              {jobs.totalPages > 1 ? (
                <nav
                  aria-label="Pagination"
                  className="mt-10 flex items-center justify-center gap-2"
                >
                  {jobs.page > 1 ? (
                    <Link href={pageLink(jobs.page - 1)} className="btn-outline px-4 py-2.5 text-sm">
                      Previous
                    </Link>
                  ) : null}
                  <span className="px-4 text-sm text-muted-foreground">
                    Page {jobs.page} of {jobs.totalPages}
                  </span>
                  {jobs.hasNext ? (
                    <Link href={pageLink(jobs.page + 1)} className="btn-outline px-4 py-2.5 text-sm">
                      Next
                    </Link>
                  ) : null}
                </nav>
              ) : null}
            </>
          ) : (
            <EmptyState
              title="No roles match those filters"
              body="Try widening the city or salary filters — or submit your resume and we will reach out when a matching role opens."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/jobs" className="btn-outline">
                    Clear filters
                  </Link>
                  <Link href="/candidates#submit" className="btn-cta">
                    Submit resume
                  </Link>
                </div>
              }
            />
          )}
        </div>
      </Section>
    </>
  );
}
