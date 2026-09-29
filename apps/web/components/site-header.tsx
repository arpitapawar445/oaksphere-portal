'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ConsultationModal } from '@/components/consultation-modal';
import { cn } from '@/components/ui';
import type { SiteSettings } from '@/lib/types';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/industries', label: 'Industries' },
  { href: '/jobs', label: 'Jobs' },
  { href: '/employers', label: 'Employers' },
  { href: '/candidates', label: 'Candidates' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${'OAKsphere'} home`}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-display text-lg font-extrabold text-cta">
            O
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight">OAKsphere</span>
            <span className="mt-0.5 hidden text-[11px] font-medium text-muted-foreground sm:block">
              {settings.taglines.motto ?? 'Strength of an OAK. Reach of a sphere.'}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {LINKS.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-semibold transition',
                  active ? 'bg-secondary text-primary' : 'text-muted-foreground hover:text-primary',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/candidates" className="btn-outline px-4 py-2.5 text-sm">
            Find Jobs
          </Link>
          <Link href="/employers" className="btn-cta px-4 py-2.5 text-sm">
            Hire Talent
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg border border-border p-2 lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border bg-background lg:hidden">
          <nav className="container flex flex-col py-3" aria-label="Mobile">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-3 text-sm font-semibold text-primary hover:bg-secondary"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 pb-2">
              <Link href="/candidates" className="btn-outline px-4 py-2.5 text-sm">
                Find Jobs
              </Link>
              <Link href="/employers" className="btn-cta px-4 py-2.5 text-sm">
                Hire Talent
              </Link>
            </div>
            <ConsultationModal className="mb-3 w-full justify-center" />
          </nav>
        </div>
      ) : null}
    </header>
  );
}
