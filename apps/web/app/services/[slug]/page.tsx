import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { Accordion } from '@/components/accordion';
import { EmployerForm } from '@/components/forms/employer-form';
import { Icon } from '@/components/icon';
import { Badge, Card, Section, SectionHeading } from '@/components/ui';
import { getFaqs, getService, getServices } from '@/lib/content';

export const revalidate = 300;

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const service = await getService(params.slug);
  if (!service) return { title: 'Service not found' };
  return {
    title: service.title,
    description: service.shortDesc,
  };
}

export default async function ServiceDetailPage({ params }: { params: { slug: string } }) {
  const service = await getService(params.slug);
  if (!service) notFound();

  const [services, faqs] = await Promise.all([getServices(), getFaqs('employer')]);
  const related = services.filter((item) => item.slug !== service.slug).slice(0, 3);

  return (
    <>
      <section className="bg-gradient-hero py-14 text-white sm:py-20">
        <div className="container max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-xs text-white/60">
            <Link href="/services" className="hover:text-cta">
              Services
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white/85">{service.title}</span>
          </nav>
          <h1 className="mt-5 text-balance text-3xl font-extrabold sm:text-4xl">{service.title}</h1>
          <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
            {service.shortDesc}
          </p>
          {service.sla ? (
            <p className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold">
              <Clock size={16} className="text-cta" />
              {service.sla}
            </p>
          ) : null}
        </div>
      </section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary">
              <Icon name={service.icon} size={22} />
            </span>

            <h2 className="mt-6 font-display text-2xl font-extrabold">Overview</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
              {service.longDesc || service.shortDesc}
            </p>

            {service.deliverables?.length ? (
              <div className="mt-10">
                <h2 className="font-display text-xl font-extrabold">What you get</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-4 text-sm"
                    >
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-10 rounded-xl border border-cta/40 bg-cta/10 p-6">
              <h2 className="font-display text-lg font-extrabold">Ready to start?</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Share the requirement and a recruiter will call within 1 business hour with a
                shortlist plan and timeline.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/employers" className="btn-cta">
                  Share a requirement
                  <ArrowRight size={17} />
                </Link>
                <Link href="/jobs" className="btn-outline">
                  Browse live roles
                </Link>
              </div>
            </div>

            {faqs.length ? (
              <div className="mt-12">
                <h2 className="font-display text-xl font-extrabold">
                  Questions employers ask about this service
                </h2>
                <div className="mt-4">
                  <Accordion
                    items={faqs.slice(0, 5).map((faq) => ({
                      id: faq._id,
                      question: faq.question,
                      answer: faq.answer,
                    }))}
                  />
                </div>
              </div>
            ) : null}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h2 className="font-display text-lg font-extrabold">Enquire about {service.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Fields marked * are required. We reply within 1 business hour.
              </p>
              <div className="mt-5">
                <EmployerForm defaultRole={service.title} />
              </div>
            </div>
          </aside>
        </div>
      </Section>

      {related.length ? (
        <Section muted>
          <SectionHeading
            eyebrow="Related"
            title="Other ways we can help"
            subtitle="Most hiring plans combine two or three of these motions."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {related.map((item) => (
              <Card key={item._id}>
                <Badge tone="outline">{item.title}</Badge>
                <p className="mt-3 text-sm text-muted-foreground">{item.shortDesc}</p>
                <Link
                  href={`/services/${item.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-cta"
                >
                  Read more
                  <ArrowRight size={15} />
                </Link>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
