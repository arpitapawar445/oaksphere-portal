import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/* ───────────────────────────── layout blocks ───────────────────────── */

export function Section({
  children,
  className,
  id,
  muted = false,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  muted?: boolean;
}) {
  return (
    <section id={id} className={cn('py-14 sm:py-20', muted && 'bg-secondary', className)}>
      <div className="container">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  as: Tag = 'h2',
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: 'center' | 'left';
  as?: 'h1' | 'h2' | 'h3';
}) {
  return (
    <div className={cn('max-w-3xl', align === 'center' ? 'mx-auto text-center' : 'text-left')}>
      {eyebrow ? (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-cta">{eyebrow}</p>
      ) : null}
      <Tag className="text-balance text-2xl font-extrabold leading-tight sm:text-3xl md:text-4xl">
        {title}
      </Tag>
      {subtitle ? (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{subtitle}</p>
      ) : null}
    </div>
  );
}

/* ─────────────────────────────── surfaces ─────────────────────────── */

export function Card({
  children,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'li' | 'form';
}) {
  return (
    <Tag className={cn('card-surface p-6', className)}>
      {children}
    </Tag>
  );
}

const BADGE_TONES = {
  neutral: 'bg-secondary text-primary',
  primary: 'bg-primary text-primary-foreground',
  cta: 'bg-cta/15 text-cta',
  success: 'bg-success/12 text-success',
  outline: 'border border-border text-muted-foreground',
} as const;

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof BADGE_TONES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
        BADGE_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="font-display text-2xl font-extrabold text-cta sm:text-3xl">{value}</p>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-white/70 sm:text-sm">
        {label}
      </p>
    </div>
  );
}

/* ──────────────────────────────── forms ───────────────────────────── */

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-primary">
        {label}
        {required ? <span className="ml-0.5 text-cta">*</span> : null}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

const controlBase =
  'w-full rounded-lg border bg-card px-3.5 py-2.5 text-sm text-foreground shadow-sm transition placeholder:text-muted-foreground/70 focus:border-cta focus:outline-none focus:ring-2 focus:ring-cta/30 disabled:cursor-not-allowed disabled:bg-secondary';

const controlTone = (invalid?: boolean) =>
  invalid ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : 'border-input';

export function Input({
  invalid,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input className={cn(controlBase, controlTone(invalid), className)} {...props} />;
}

export function Textarea({
  invalid,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea rows={4} className={cn(controlBase, controlTone(invalid), className)} {...props} />
  );
}

export function Select({
  invalid,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select className={cn(controlBase, controlTone(invalid), 'pr-8', className)} {...props}>
      {children}
    </select>
  );
}

export function Checkbox({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={cn('flex items-start gap-3 text-sm text-muted-foreground', className)}>
      <input
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-input text-cta focus:ring-cta/40"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}

/** Accessible honeypot — bots fill it, humans never see it. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
      <label htmlFor="hp">Leave this field empty</label>
      <input id="hp" name="hp" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-secondary/60 p-10 text-center">
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{body}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
