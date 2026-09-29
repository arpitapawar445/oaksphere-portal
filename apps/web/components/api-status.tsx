'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CloudOff, DatabaseZap, Loader2, RefreshCw } from 'lucide-react';
import { HEALTH_URL } from '@/lib/api';
import { cn } from './ui';

/**
 * The site fetches its content on the server, and a dead API (or a dead MongoDB) used to degrade
 * into empty job lists with no explanation. This probes /healthz from the browser — the only place
 * that can tell the difference — and says so.
 */
type Status = 'probing' | 'up' | 'database' | 'offline';

const PROBE_TIMEOUT_MS = 8_000;
const RETRY_WHEN_DOWN_MS = 8_000;
// Short enough that a crash shows within half a minute on an already-open page; the endpoint is
// cheap (one ping) and pauses entirely while the tab is in the background.
const RETRY_WHEN_UP_MS = 30_000;
/** Two consecutive failures, so one dropped connection never flashes a banner. */
const OFFLINE_AFTER_FAILURES = 2;

export function ApiStatus() {
  const [status, setStatus] = useState<Status>('probing');
  const [retrying, setRetrying] = useState(false);
  const statusRef = useRef<Status>('probing');
  const failuresRef = useRef(0);

  const probe = useCallback(async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
    try {
      const response = await fetch(HEALTH_URL, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      const payload = (await response.json().catch(() => undefined)) as { ok?: boolean } | undefined;
      failuresRef.current = 0;
      const next: Status = payload?.ok === true ? 'up' : 'database';
      statusRef.current = next;
      setStatus(next);
    } catch {
      failuresRef.current += 1;
      if (failuresRef.current >= OFFLINE_AFTER_FAILURES) {
        statusRef.current = 'offline';
        setStatus('offline');
      }
    } finally {
      clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = (ms: number): void => {
      if (!cancelled) timer = setTimeout(run, ms);
    };

    const run = async (): Promise<void> => {
      if (cancelled) return;
      // A backgrounded tab is not looking at the data — stop hammering the free-tier API.
      if (document.visibilityState === 'hidden') {
        schedule(RETRY_WHEN_UP_MS);
        return;
      }
      await probe();
      if (cancelled) return;
      schedule(statusRef.current === 'up' ? RETRY_WHEN_UP_MS : RETRY_WHEN_DOWN_MS);
    };

    void run();

    const onVisibility = (): void => {
      if (document.visibilityState === 'visible') {
        clearTimeout(timer);
        void run();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [probe]);

  const retryNow = (): void => {
    setRetrying(true);
    void probe().finally(() => setRetrying(false));
  };

  if (status !== 'database' && status !== 'offline') return null;

  const offline = status === 'offline';

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-16 z-40 border-b border-primary/25 bg-cta text-primary lg:top-20"
    >
      <div className="container flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5 text-sm">
        <p className="flex items-start gap-2 font-bold">
          {offline ? (
            <CloudOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          ) : (
            <DatabaseZap className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          )}
          <span>
            {offline ? "Can't reach the OAKsphere server" : 'Database reconnecting'}
            <span className="ml-2 font-medium opacity-90">
              {offline
                ? 'Roles, services and testimonials may not be loading — retrying automatically.'
                : 'Live data may be missing from this page while the database reconnects.'}
            </span>
          </span>
        </p>

        <button
          type="button"
          onClick={retryNow}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-primary/30 px-2.5 py-1 text-xs font-extrabold transition hover:bg-primary hover:text-cta',
            retrying && 'pointer-events-none opacity-70',
          )}
        >
          {retrying ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          )}
          Retry now
        </button>
      </div>
    </div>
  );
}
