import type { Metadata } from 'next';
import Link from 'next/link';
import { Handshake, HeartHandshake, Target } from 'lucide-react';
import { ConsultationModal } from '@/components/consultation-modal';
import { Card, Section, SectionHeading, Stat } from '@/components/ui';
import { PROCESS_STEPS, getSettings } from '@/lib/site';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'OAKsphere is a 360° recruitment ecosystem connecting talent and teams across India — built on ' +
    'verified profiles, transparent reporting and a 21-day average time to hire.',
};

const VALUES = [
  {
    icon: Target,
    title: 'Calibration over volume',
    body: 'We would rather send three profiles that close than thirty that waste your interview slots.',
  },
  {
    icon: Handshake,
    title: 'Transparency by default',
    body: 'Salary bands, rejection reasons and funnel numbers are shared without you having to ask.',
  },
  {
    icon: HeartHandshake,
    title: 'Candidate dignity',
    body: 'Every candidate gets feedback and honest guidance. Nobody pays us to be shortlisted.',
  },
];

export default async function AboutPage() {
  const settings = await getSettings();
  const stats = settings.stats;

  return (
    <>
      <section className="bg-gradient-hero py-16 text-white sm:py-20">
        <div className="container max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cta">About OAKsphere</p>
          <h1 className="mt-4 text-balance text-3xl font-extrabold sm:text-4xl">
            Strength of an OAK. Reach of a sphere.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
            OAKsphere is a 360° recruitment ecosystem connecting talent and teams across India. We
            started as two recruiters working out of Pune, and grew into sector pods that have closed
            thousands of roles without ever charging a candidate.
          </p>
        </div>
        <div className="container mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-3 lg:grid-cols-5">
          <Stat value={stats.activeCandidates ?? '8,500+'} label="Active candidates" />
          <Stat value={stats.rolesClosed ?? '320+'} label="Roles closed" />
          <Stat value={stats.hiringPartners ?? '85+'} label="Hiring partners" />
          <Stat value={stats.cities ?? '18'} label="Cities served" />
          <Stat value={stats.avgTimeToHire ?? '21 days'} label="Avg. time to hire" />
        </div>
      </section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Our story"
              title="Built by recruiters who got tired of recycled CVs"
            />
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              <p>
                Most staffing firms scale by adding recruiters who forward whatever they find. We
                scaled by adding process: a calibrated intake, documented screening scorecards, and a
                follow-through discipline that does not stop at the offer letter.
              </p>
              <p>
                The result is a shortlist that arrives in 48 hours with the salary expectation,
                notice period and reference status already verified — so your managers spend their
                time interviewing, not investigating.
              </p>
              <p>
                Today we run dedicated pods across IT, BPO, BFSI, healthcare, logistics, retail,
                manufacturing and more, with a candidate network of{' '}
                {stats.candidateNetwork ?? '10,000+'} profiles.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-secondary p-7">
            <h2 className="font-display text-xl font-extrabold">Our mission</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              To make hiring predictable for growing Indian companies, and job searching honest for
              the people who work in them. That means no ghost postings, no hidden charges and no
              candidate data sold to the highest bidder.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              {[
                'Verified profiles before they reach you',
                'Feedback for every candidate we screen',
                'Replacement guarantee on permanent placements',
                'Reporting you can present to your board',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cta" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Values"
          title="Three things we refuse to compromise on"
          subtitle="These show up in how we screen, how we report and how we talk to candidates."
        />
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {VALUES.map((value) => (
            <Card key={value.title}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                <value.icon size={20} />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold">{value.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{value.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="How we work" title="The same five steps, every mandate" />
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

      <Section muted>
        <div className="rounded-2xl bg-gradient-hero p-8 text-center text-white sm:p-12">
          <h2 className="text-balance font-display text-2xl font-extrabold sm:text-3xl">
            Let us take one requirement off your desk
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-white/80 sm:text-base">
            Send a single role. If the shortlist is not better than what you are getting today, walk
            away — no retainer, no lock-in.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/employers" className="btn-cta">
              Share a requirement
            </Link>
            <ConsultationModal
              variant="outline"
              className="border-white/25 bg-white/5 text-white hover:bg-white/15 hover:text-white"
            />
          </div>
        </div>
      </Section>
    </>
  );
}
