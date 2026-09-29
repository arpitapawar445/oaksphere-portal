'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BriefcaseBusiness, MessageCircle, Phone } from 'lucide-react';
import { telLink, whatsappLink } from '@/lib/format';
import type { SiteSettings } from '@/lib/types';

/** Floating CTAs make no sense inside the team panel. */
function useHidden(): boolean {
  const pathname = usePathname();
  return pathname?.startsWith('/admin') ?? false;
}

export function WhatsAppFloat({ settings }: { settings: SiteSettings }) {
  const hidden = useHidden();
  if (hidden) return null;

  const message =
    'Hi OAKsphere, I found you online and would like help with hiring / finding a job.';

  return (
    <a
      href={whatsappLink(settings.whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with OAKsphere on WhatsApp"
      className="no-print fixed bottom-20 right-4 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-cta transition hover:scale-105 hover:bg-whatsapp-hover sm:bottom-6 sm:flex"
    >
      <MessageCircle size={26} />
    </a>
  );
}

/** Mobile-only sticky action bar (spec §7.3: tap-to-call, tap-to-WhatsApp). */
export function MobileActionBar({ settings }: { settings: SiteSettings }) {
  const hidden = useHidden();
  if (hidden) return null;

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-1 border-t border-border bg-background/95 p-2 backdrop-blur sm:hidden">
      <a
        href={telLink(settings.sitePhone)}
        className="flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-semibold text-primary"
      >
        <Phone size={18} className="text-cta" />
        Call
      </a>
      <a
        href={whatsappLink(settings.whatsapp, 'Hi OAKsphere, I need help with hiring.')}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-semibold text-primary"
      >
        <MessageCircle size={18} className="text-whatsapp" />
        WhatsApp
      </a>
      <Link
        href="/jobs"
        className="flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-semibold text-primary"
      >
        <BriefcaseBusiness size={18} className="text-cta" />
        Jobs
      </Link>
    </div>
  );
}
