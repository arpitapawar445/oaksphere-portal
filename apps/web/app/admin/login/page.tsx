'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, LockKeyhole } from 'lucide-react';
import { useToast } from '@/components/toast';
import { Field, Input } from '@/components/ui';
import { login } from '@/lib/admin';

export default function AdminLoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(undefined);

    try {
      const result = await login(email, password);
      if (!result.ok) {
        setError(result.message ?? 'Sign in failed');
        toast.error('Sign in failed', result.message);
        return;
      }
      toast.success('Welcome back', `Signed in as ${result.data?.user.email}`);
      router.replace('/admin');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-card">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-cta">
          <LockKeyhole size={20} />
        </span>
        <h1 className="mt-5 font-display text-2xl font-extrabold">Team sign in</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Use the credentials seeded by <code>npm run seed</code>.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <Field label="Email" htmlFor="admin-email" required>
            <Input
              id="admin-email"
              type="email"
              value={email}
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@oaksphereconnect.com"
              required
            />
          </Field>

          <Field label="Password" htmlFor="admin-password" required error={error}>
            <Input
              id="admin-password"
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
            />
          </Field>

          <button type="submit" className="btn-cta w-full justify-center" disabled={submitting}>
            {submitting ? <Loader2 className="animate-spin" size={17} /> : null}
            Sign in
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          Looking for the website?{' '}
          <Link href="/" className="font-semibold text-cta">
            Go back home
          </Link>
        </p>
      </div>
    </div>
  );
}
