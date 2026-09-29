'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  apiDelete,
  apiGetClient,
  apiPatch,
  apiPost,
  type ApiResult,
} from './api';
import type { AdminUser } from './types';

const TOKEN_KEY = 'oaksphere.admin.token';
const USER_KEY = 'oaksphere.admin.user';

export const session = {
  token(): string | null {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  user(): AdminUser | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as AdminUser) : null;
    } catch {
      return null;
    }
  },
  save(token: string, user: AdminUser): void {
    window.localStorage.setItem(TOKEN_KEY, token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear(): void {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  },
};

export interface LoginResponse {
  accessToken: string;
  expiresIn: string;
  user: AdminUser;
}

export async function login(email: string, password: string): Promise<ApiResult<LoginResponse>> {
  const result = await apiPost<LoginResponse>('/auth/login', { email, password });
  if (result.ok && result.data) {
    session.save(result.data.accessToken, result.data.user);
    // Publish immediately so the layout does not bounce back to the login screen.
    syncSession();
  }
  return result;
}

/* ─────────────────────── shared session store ─────────────────────── */

interface SessionState {
  token: string | null;
  user: AdminUser | null;
  /** False until the browser storage has been read — keeps hydration safe. */
  ready: boolean;
}

let state: SessionState = { token: null, user: null, ready: false };
const listeners = new Set<() => void>();

const publish = (next: SessionState): void => {
  state = next;
  for (const listener of listeners) listener();
};

/** Re-reads localStorage and notifies every mounted consumer. */
export function syncSession(): void {
  publish({ token: session.token(), user: session.user(), ready: true });
}

/**
 * One shared store rather than per-component state: the admin layout and the
 * page beneath it must agree on the token the moment sign-in completes.
 */
export function useSession() {
  const [snapshot, setSnapshot] = useState<SessionState>(state);

  useEffect(() => {
    const listener = () => setSnapshot(state);
    listeners.add(listener);
    if (state.ready) listener();
    else syncSession();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const logout = useCallback(() => {
    session.clear();
    publish({ token: null, user: null, ready: true });
  }, []);

  return { token: snapshot.token, user: snapshot.user, ready: snapshot.ready, logout };
}

export interface AdminQueryState {
  data: unknown;
  loading: boolean;
  error?: string;
}

/**
 * Authenticated GET with a manual `reload`. Returns `null` data until the first
 * response lands so tables can render their own empty state.
 */
export function useAdminData<T>(path: string | null, token: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const reload = useCallback(async () => {
    if (!path || !token) return;
    setLoading(true);
    const result = await apiGetClient<T>(path, token);
    if (result.ok) {
      setData(result.data ?? null);
      setError(undefined);
    } else {
      setError(result.message);
    }
    setLoading(false);
  }, [path, token]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload, setData };
}

export const adminPatch = <T>(path: string, body: unknown, token: string) =>
  apiPatch<T>(path, body, token);

export const adminPost = <T>(path: string, body: unknown, token: string) =>
  apiPost<T>(path, body, token);

export const adminDelete = <T>(path: string, token: string) => apiDelete<T>(path, token);

/** Extract the rows + total from either a paginated envelope or a bare array. */
export function rowsOf<T>(payload: unknown): { rows: T[]; total: number } {
  if (Array.isArray(payload)) return { rows: payload as T[], total: payload.length };
  if (payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data)) {
    const page = payload as { data: T[]; total?: number };
    return { rows: page.data, total: page.total ?? page.data.length };
  }
  return { rows: [], total: 0 };
}
