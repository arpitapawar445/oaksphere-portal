import type { ApiError } from './types';

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

/**
 * Unversioned liveness probe. It sits outside `/api/v1` (alongside the uptime monitors) and is the
 * only endpoint the browser can poll to tell "the API is down" from "the database is down".
 */
export const HEALTH_URL = `${API_URL.replace(/\/api\/v1\/?$/, '')}/healthz`;

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  message?: string;
  errors?: ApiError[];
  /** True when the free-tier API was asleep and did not answer. */
  waking?: boolean;
}

/* ───────────────────────── server components ───────────────────────── */

/**
 * Read-only fetch used by server components. Returns `null` instead of throwing so
 * a sleeping free-tier API degrades into a graceful empty state rather than a 500.
 */
export async function apiGet<T>(path: string, revalidateSeconds = 60): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      next: { revalidate: revalidateSeconds },
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

/* ─────────────────────────── client mutations ──────────────────────── */

const WAKING_MESSAGE =
  'The server is waking up. Please try again in a few seconds — your details were not lost.';

async function request<T>(
  path: string,
  init: RequestInit & { token?: string | null; timeoutMs?: number } = {},
): Promise<ApiResult<T>> {
  const { token, timeoutMs = 45_000, headers, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers: {
        Accept: 'application/json',
        ...(rest.body && !(rest.body instanceof FormData)
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers ?? {}),
      },
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => undefined);

    if (response.ok) {
      return { ok: true, status: response.status, data: payload as T };
    }

    return {
      ok: false,
      status: response.status,
      message: (payload as { message?: string })?.message ?? 'Something went wrong.',
      errors: (payload as { errors?: ApiError[] })?.errors,
    };
  } catch (error) {
    const aborted = (error as Error)?.name === 'AbortError';
    return {
      ok: false,
      status: aborted ? 408 : 0,
      message: WAKING_MESSAGE,
      waking: true,
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Authenticated GET for client components (admin screens). */
export const apiGetClient = <T>(path: string, token?: string | null) =>
  request<T>(path, { method: 'GET', token });

export const apiPost = <T>(path: string, body: unknown, token?: string | null) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(body), token });

export const apiPatch = <T>(path: string, body: unknown, token?: string | null) =>
  request<T>(path, { method: 'PATCH', body: JSON.stringify(body), token });

export const apiDelete = <T>(path: string, token?: string | null) =>
  request<T>(path, { method: 'DELETE', token });

/** Multipart upload — never set Content-Type by hand; the browser adds the boundary. */
export const apiPostForm = <T>(path: string, form: FormData, token?: string | null) =>
  request<T>(path, { method: 'POST', body: form, token, timeoutMs: 90_000 });

/* ───────────────────────────── helpers ─────────────────────────────── */

/** Flatten an API error into a `field -> message` map for inline form errors. */
export function toFieldErrors(errors?: ApiError[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const error of errors ?? []) {
    if (!map[error.path]) map[error.path] = error.message;
  }
  return map;
}

export function buildQuery(params: Record<string, unknown>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || String(value).length === 0) continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}
