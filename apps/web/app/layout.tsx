import type { Metadata, Viewport } from 'next';
import { Inter, Sora } from 'next/font/google';
import { ToastProvider } from '@/components/toast';
import { SiteHeader } from '@/components/site-header';
import { ApiStatus } from '@/components/api-status';
import { SiteFooter } from '@/components/site-footer';
import { MobileActionBar, WhatsAppFloat } from '@/components/whatsapp-float';
import { HashRedirect } from '@/components/hash-redirect';
import { getIndustries, getServices } from '@/lib/content';
import { getSettings } from '@/lib/site';
import './globals.css';

const sora = Sora({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: "OAKsphere — India's Trusted Recruitment Partner",
    template: '%s | OAKsphere',
  },
  description:
    'OAKsphere is a 360° recruitment ecosystem: verified shortlists in 48 hours, 21-day average ' +
    'time to hire, pan-India hiring across 25+ cities. Hire talent or find your next role.',
  keywords: [
    'recruitment agency India',
    'staffing solutions',
    'bulk hiring',
    'IT recruitment',
    'BPO hiring',
    'executive search',
  ],
  openGraph: {
    title: "OAKsphere — India's Trusted Recruitment Partner",
    description:
      'Connecting talent. Building teams. Powering growth. Verified shortlists in 48 hours.',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0d2030',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Fetched once per render pass and reused by the header, footer and floats.
  const [settings, services, industries] = await Promise.all([
    getSettings(),
    getServices(),
    getIndustries(),
  ]);

  return (
    <html lang="en-IN" className={`${sora.variable} ${inter.variable}`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ToastProvider>
          <HashRedirect />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <SiteHeader settings={settings} />
          <ApiStatus />
          <main id="main" className="pb-16 sm:pb-0">
            {children}
          </main>
          <SiteFooter settings={settings} services={services} industries={industries} />
          <WhatsAppFloat settings={settings} />
          <MobileActionBar settings={settings} />
        </ToastProvider>
      </body>
    </html>
  );
}
