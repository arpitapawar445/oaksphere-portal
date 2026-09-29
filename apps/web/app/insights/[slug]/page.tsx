import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Badge, Section } from '@/components/ui';
import { getInsight, getInsights } from '@/lib/content';
import { formatDate } from '@/lib/format';

export const revalidate = 300;

export async function generateStaticParams() {
  const insights = await getInsights(20);
  return insights.map((insight) => ({ slug: insight.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const insight = await getInsight(params.slug);
  if (!insight) return { title: 'Insight not found' };
  return { title: insight.title, description: insight.excerpt };
}

export default async function InsightPage({ params }: { params: { slug: string } }) {
  const insight = await getInsight(params.slug);
  if (!insight) notFound();

  const others = (await getInsights(4)).filter((item) => item.slug !== insight.slug).slice(0, 3);

  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <Link
          href="/#insights"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-cta"
        >
          <ArrowLeft size={16} />
          Back to insights
        </Link>

        <Badge tone="outline" className="mt-6">
          {insight.tag || 'Insight'}
        </Badge>
        <h1 className="mt-4 text-balance text-3xl font-extrabold sm:text-4xl">{insight.title}</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          {formatDate(insight.publishedAt)} · {insight.readMinutes} min read
        </p>

        <p className="mt-8 border-l-4 border-cta pl-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {insight.excerpt}
        </p>

        <div className="mt-8 space-y-5 text-base leading-relaxed text-foreground/85">
          {insight.body.split('\n\n').map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-gradient-hero p-7 text-white">
          <h2 className="font-display text-xl font-extrabold">Want this applied to your hiring?</h2>
          <p className="mt-2 text-sm text-white/80">
            Share one requirement and we will show you the shortlist process behind these numbers.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/employers" className="btn-cta">
              Share a requirement
            </Link>
            <Link
              href="/jobs"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/15"
            >
              Browse jobs
            </Link>
          </div>
        </div>

        {others.length ? (
          <div className="mt-12">
            <h2 className="font-display text-lg font-extrabold">More from the playbook</h2>
            <ul className="mt-4 space-y-3">
              {others.map((item) => (
                <li key={item._id}>
                  <Link
                    href={`/insights/${item.slug}`}
                    className="block rounded-xl border border-border bg-card p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card-hover"
                  >
                    <p className="font-display text-sm font-bold">{item.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{item.excerpt}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </Section>
  );
}
