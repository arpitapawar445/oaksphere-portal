'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

/**
 * The original site used HashRouter, so every old link looks like `/#/services`.
 * Those links must keep working after moving to real routes.
 */
export function HashRedirect() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const go = () => {
      const hash = window.location.hash;
      if (!hash || !hash.startsWith('#/')) return;
      const target = hash.slice(1).replace(/^\/+/, '/');
      if (target === pathname) return;
      router.replace(target || '/');
    };

    go();
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, [router, pathname]);

  return null;
}
