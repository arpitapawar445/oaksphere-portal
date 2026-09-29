import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ConsultationModal } from '@/components/consultation-modal';
import { Icon } from '@/components/icon';
import { Card, EmptyState, Section, SectionHeading } from '@/components/ui';
import { getServices } from '@/lib/content';
import { getSettings } from '@/lib/site';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Recruitment & Staffing Services',
  description:
    'Permanent staffing, contract manpower, bulk hiring (100+), campus drives, executive search, ' +
    'payroll and compliance, remote hiring, gig staffing and walk-in drives.',
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);

  return (
    <>
      <section className="bg-gradient-hero py-16 text-white sm:py-20">
        <div className="container max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cta">Services</p>
          <h1 className="mt-4 text-balance text-3xl font-extrabold sm:text-4xl">
            Nine hiring motions, one accountable team
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
            {settings.taglines.primary} Whether you need one senior engineer or 120 frontline hires in
            three cities, the process and reporting stay the same.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/employers" className="btn-cta">
              Share a requirement
            </Link>
            <ConsultationModal
              variant="outline"
              className="border-white/25 bg-white/5 text-white hover:bg-white/15 hover:text-white"
            />
          </div>
        </div>
      </section>

      <Section>
        {services.length ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {services.map((service) => (
              <Card key={service._id} as="article" className="flex h-full flex-col">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                  <Icon name={service.icon} />
                </span>
                <h2 className="mt-4 font-display text-lg font-bold">
                  <Link href={`/services/${service.slug}`} className="transition hover:text-cta">
                    {service.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {service.shortDesc}
                </p>

                {service.deliverables?.length ? (
                  <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                    {service.deliverables.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {service.sla ? (
                  <p className="mt-4 rounded-lg bg-secondary px-3 py-2 text-xs font-semibold text-primary">
                    {service.sla}
                  </p>
                ) : null}

                <Link
                  href={`/services/${service.slug}`}
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-cta transition hover:gap-2.5"
                >
                  Service detail
                  <ArrowRight size={15} />
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Services are loading"
            body="Service listings come from the API. Start the backend and refresh, or share your requirement and we will respond directly."
            action={
              <Link href="/employers" className="btn-cta">
                Share a requirement
              </Link>
            }
          />
        )}
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Not sure which one?"
          title="Send the brief — we will recommend the motion"
          subtitle="Most clients start with one role and scale into a bulk drive or a managed payroll engagement within two quarters."
          as="h2"
        />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/employers" className="btn-cta">
            Post a requirement
          </Link>
          <ConsultationModal />
        </div>
      </Section>
    </>
  );
}
