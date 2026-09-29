import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ContactForm } from '@/components/forms/contact-form';
import { Card, Section, SectionHeading } from '@/components/ui';
import { telLink, whatsappLink } from '@/lib/format';
import { FOOTER_CITIES, getSettings } from '@/lib/site';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Call +91 98605 00768, message us on WhatsApp or email contact@oaksphereconnect.com. ' +
    'Pan-India hiring network across 25+ cities.',
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  const settings = await getSettings();
  const rawCity = searchParams.city;
  const city = Array.isArray(rawCity) ? rawCity[0] : rawCity;

  const socialEntries = Object.entries(settings.socials ?? {}).filter(([, url]) => !!url);

  return (
    <>
      <section className="bg-gradient-hero py-16 text-white sm:py-20">
        <div className="container max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cta">Contact</p>
          <h1 className="mt-4 text-balance text-3xl font-extrabold sm:text-4xl">
            Talk to a recruiter, not a form queue
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
            {settings.coverage}. Calls and WhatsApp messages are answered within one business hour on
            working days — usually much faster.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={telLink(settings.sitePhone)} className="btn-cta">
              <Phone size={18} />
              {settings.sitePhone}
            </a>
            <a
              href={whatsappLink(
                settings.whatsapp,
                city ? `Hi OAKsphere, I am enquiring from ${city}.` : 'Hi OAKsphere, I have an enquiry.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              <MessageCircle size={18} />
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-4">
            <ContactCard
              icon={<Phone size={20} />}
              title="Phone"
              value={settings.sitePhone}
              href={telLink(settings.sitePhone)}
              hint="Mon–Sat, 9:30am – 7:00pm IST"
            />
            <ContactCard
              icon={<MessageCircle size={20} />}
              title="WhatsApp"
              value="Chat with a recruiter"
              href={whatsappLink(settings.whatsapp, 'Hi OAKsphere, I have an enquiry.')}
              hint="Fastest response channel"
            />
            <ContactCard
              icon={<Mail size={20} />}
              title="Email"
              value={settings.email}
              href={`mailto:${settings.email}`}
              hint="For documents and formal enquiries"
            />
            <ContactCard
              icon={<MapPin size={20} />}
              title="Coverage"
              value={settings.coverage}
              hint={settings.addressLine || 'Remote-first team, pan-India delivery'}
            />

            <Card>
              <h2 className="flex items-center gap-2 font-display text-base font-bold">
                <Clock size={17} className="text-cta" />
                Response promise
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every enquiry is logged and answered by a human within one business hour. Shortlists
                land within {settings.stats.shortlistSlaHours ?? '48'} hours.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {socialEntries.map(([key, url]) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary transition hover:border-cta hover:text-cta"
                  >
                    {key}
                  </a>
                ))}
              </div>
            </Card>
          </div>

          <div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
              <h2 className="font-display text-2xl font-extrabold">
                Send us a message
                {city ? <span className="text-muted-foreground"> · {city}</span> : null}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Tell us whether this is about hiring, job seeking or a partnership — it routes to the
                right pod.
              </p>
              <div className="mt-6">
                <ContactForm defaultCity={city ?? ''} defaultSubject={city ? `Enquiry from ${city}` : ''} />
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-border bg-secondary p-5">
              <p className="text-sm font-semibold text-primary">Browse by city</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {FOOTER_CITIES.map((item) => (
                  <Link
                    key={item}
                    href={`/contact?city=${encodeURIComponent(item)}`}
                    className="rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-primary shadow-soft transition hover:text-cta"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="Already know what you need?"
          title="Skip the form — go straight to the funnel"
          subtitle="Two dedicated flows, so nothing gets lost between teams."
        />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/employers" className="btn-cta">
            I am hiring
          </Link>
          <Link href="/candidates" className="btn-outline">
            I am job seeking
          </Link>
        </div>
      </Section>
    </>
  );
}

function ContactCard({
  icon,
  title,
  value,
  hint,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  hint?: string;
  href?: string;
}) {
  const body = (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </span>
        <span className="mt-0.5 block break-words font-display text-base font-bold text-primary">
          {value}
        </span>
        {hint ? <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span> : null}
      </span>
    </>
  );

  if (!href) {
    return <div className="flex items-start gap-4 rounded-xl border border-border bg-card p-5 shadow-soft">{body}</div>;
  }

  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
      className="card-surface flex items-start gap-4 p-5"
    >
      {body}
    </a>
  );
}
