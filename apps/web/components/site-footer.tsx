import Link from 'next/link';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { telLink, whatsappLink } from '@/lib/format';
import type { Industry, Service, SiteSettings } from '@/lib/types';
import { FOOTER_CITIES } from '@/lib/site';

const SOCIAL_LABELS: Record<string, string> = {
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X',
  youtube: 'YouTube',
};

export function SiteFooter({
  settings,
  services = [],
  industries = [],
}: {
  settings: SiteSettings;
  services?: Service[];
  industries?: Industry[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-primary-deep text-white">
      <div className="container grid gap-10 py-14 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 font-display text-lg font-extrabold text-cta">
              O
            </span>
            <span className="font-display text-lg font-extrabold">OAKsphere</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            {settings.taglines.secondary ??
              "India's Trusted Recruitment Partner for Fast-Growing Companies"}
          </p>

          <div className="mt-6 space-y-3 text-sm">
            <a
              href={telLink(settings.sitePhone)}
              className="flex items-center gap-2.5 text-white/85 transition hover:text-cta"
            >
              <Phone size={16} className="text-cta" />
              {settings.sitePhone}
            </a>
            <a
              href={whatsappLink(settings.whatsapp, 'Hi OAKsphere, I would like to discuss hiring.')}
              className="flex items-center gap-2.5 text-white/85 transition hover:text-cta"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={16} className="text-whatsapp" />
              WhatsApp us
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-2.5 text-white/85 transition hover:text-cta"
            >
              <Mail size={16} className="text-cta" />
              {settings.email}
            </a>
            <p className="flex items-center gap-2.5 text-white/70">
              <MapPin size={16} className="text-cta" />
              {settings.coverage}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {Object.entries(settings.socials ?? {})
              .filter(([, url]) => !!url)
              .map(([key, url]) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/80 transition hover:border-cta hover:text-cta"
                >
                  {SOCIAL_LABELS[key] ?? key}
                </a>
              ))}
          </div>
        </div>

        <FooterColumn title="Services">
          {(services.length
            ? services.map((service) => ({ href: `/services/${service.slug}`, label: service.title }))
            : [
                { href: '/services', label: 'Permanent Staffing' },
                { href: '/services', label: 'Contract Staffing' },
                { href: '/services', label: 'Bulk Hiring (100+)' },
                { href: '/services', label: 'Executive Search' },
                { href: '/services', label: 'Payroll & Compliance' },
              ]
          ).map((item) => (
            <FooterLink key={`${item.href}-${item.label}`} href={item.href}>
              {item.label}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Industries">
          {(industries.length
            ? industries.map((industry) => ({ href: `/industries/${industry.slug}`, label: industry.title }))
            : [
                { href: '/industries', label: 'IT' },
                { href: '/industries', label: 'BPO' },
                { href: '/industries', label: 'BFSI' },
                { href: '/industries', label: 'Healthcare' },
                { href: '/industries', label: 'Logistics' },
              ]
          ).map((item) => (
            <FooterLink key={`${item.href}-${item.label}`} href={item.href}>
              {item.label}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Cities">
          {FOOTER_CITIES.map((city) => (
            <FooterLink key={city} href={`/contact?city=${encodeURIComponent(city)}`}>
              {city}
            </FooterLink>
          ))}
        </FooterColumn>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.email.split('@')[1] ?? 'oaksphereconnect.com'} · All rights reserved.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/contact" className="transition hover:text-cta">
              Privacy
            </Link>
            <Link href="/contact" className="transition hover:text-cta">
              Terms
            </Link>
            <Link href="/jobs" className="transition hover:text-cta">
              Browse jobs
            </Link>
            <Link href="/admin" className="transition hover:text-cta">
              Team login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-cta">{title}</p>
      <ul className="mt-4 space-y-2.5 text-sm text-white/75">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="transition hover:text-cta">
        {children}
      </Link>
    </li>
  );
}
