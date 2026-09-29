'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2, LogOut } from 'lucide-react';
import { useSession } from '@/lib/admin';
import { cn } from '@/components/ui';

const NAV_GROUPS = [
  {
    label: 'Pipeline',
    links: [
      { href: '/admin', label: 'Overview' },
      { href: '/admin/applications', label: 'Applications' },
      { href: '/admin/candidates', label: 'Candidates' },
    ],
  },
  {
    label: 'Inbox',
    links: [
      { href: '/admin/leads', label: 'Leads' },
      { href: '/admin/enquiries', label: 'Employer enquiries' },
      { href: '/admin/messages', label: 'Contact messages' },
    ],
  },
  {
    label: 'Jobs board',
    links: [{ href: '/admin/jobs', label: 'Jobs' }],
  },
  {
    label: 'Website content',
    links: [
      { href: '/admin/content/services', label: 'Services' },
      { href: '/admin/content/industries', label: 'Industries' },
      { href: '/admin/content/faqs', label: 'FAQs' },
      { href: '/admin/content/testimonials', label: 'Testimonials' },
      { href: '/admin/content/insights', label: 'Insights' },
    ],
  },
  {
    label: 'Configuration',
    links: [
      { href: '/admin/settings', label: 'Site settings' },
      { href: '/admin/users', label: 'Team & roles' },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { token, user, ready, logout } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === '/admin/login';

  useEffect(() => {
    if (ready && !token && !isLogin) router.replace('/admin/login');
  }, [ready, token, isLogin, router]);

  if (isLogin) return <>{children}</>;

  if (!ready || !token) {
    return (
      <div className="container flex min-h-[50vh] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="animate-spin" size={16} />
        Checking your session…
      </div>
    );
  }

  return (
    <div className="border-t border-border bg-secondary/40">
      <div className="container grid gap-8 py-8 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
            <p className="px-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              Signed in
            </p>
            <p className="mt-1 truncate px-2 text-sm font-semibold text-primary">{user?.email}</p>
            <p className="mt-0.5 px-2 text-xs capitalize text-muted-foreground">{user?.role}</p>

            <nav aria-label="Admin sections" className="mt-4 space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                    {group.label}
                  </p>
                  <ul className="mt-1.5 space-y-0.5">
                    {group.links.map((link) => {
                      const active =
                        link.href === '/admin' ? pathname === '/admin' : pathname.startsWith(link.href);
                      return (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className={cn(
                              'block rounded-lg px-2.5 py-2 text-sm font-medium transition',
                              active
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:bg-secondary hover:text-primary',
                            )}
                          >
                            {link.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => {
                logout();
                router.replace('/admin/login');
              }}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-red-600 transition hover:border-red-300"
            >
              <LogOut size={15} />
              Sign out
            </button>
            <Link
              href="/"
              className="mt-2 block px-2 text-center text-xs text-muted-foreground hover:text-cta"
            >
              ← Back to the website
            </Link>
          </div>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
