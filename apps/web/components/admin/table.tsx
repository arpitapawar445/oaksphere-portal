'use client';

import { useState, type ReactNode } from 'react';
import { Loader2, Save, Search } from 'lucide-react';
import { cn, Input, Select } from '@/components/ui';

export interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => ReactNode;
  className?: string;
}

export function AdminTable<T>({
  columns,
  rows,
  loading,
  emptyTitle = 'Nothing here yet',
  emptyBody = 'New submissions will appear here as they arrive.',
  keyOf,
  actions,
}: {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  emptyTitle?: string;
  emptyBody?: string;
  keyOf: (row: T) => string;
  actions?: (row: T) => ReactNode;
}) {
  if (loading && !rows.length) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card p-12 text-sm text-muted-foreground">
        <Loader2 className="animate-spin" size={16} />
        Loading…
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
        <p className="font-display text-base font-bold">{emptyTitle}</p>
        <p className="mt-1.5 text-sm text-muted-foreground">{emptyBody}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-soft">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/70 text-left">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted-foreground',
                  column.className,
                )}
              >
                {column.label}
              </th>
            ))}
            {actions ? (
              <th scope="col" className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Actions
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={keyOf(row)} className="border-b border-border/70 last:border-0 hover:bg-secondary/40">
              {columns.map((column) => (
                <td key={column.key} className={cn('px-4 py-3 align-top text-foreground/90', column.className)}>
                  {column.render
                    ? column.render(row)
                    : String((row as Record<string, unknown>)[column.key] ?? '—')}
                </td>
              ))}
              {actions ? <td className="px-4 py-3 align-top text-right">{actions(row)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TONES = {
  neutral: 'bg-secondary text-primary',
  cta: 'bg-cta/15 text-cta',
  success: 'bg-success/15 text-success',
  danger: 'bg-red-100 text-red-700',
  primary: 'bg-primary text-primary-foreground',
} as const;

export function Pill({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: keyof typeof TONES;
}) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', TONES[tone])}>
      {children}
    </span>
  );
}

/**
 * Status workflow control with an optional audit note — the admin-side equivalent
 * of the `PATCH /admin/*` contract.
 */
export function StatusControl({
  value,
  options,
  onApply,
  withNote = true,
}: {
  value: string;
  options: readonly string[];
  onApply: (patch: { status?: string; note?: string }) => Promise<void>;
  withNote?: boolean;
}) {
  const [status, setStatus] = useState(value);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const apply = async () => {
    setSaving(true);
    try {
      await onApply({
        ...(status !== value ? { status } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      setNote('');
      setDirty(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <Select
        value={status}
        onChange={(event) => {
          setStatus(event.target.value);
          setDirty(true);
        }}
        aria-label="Update status"
        className="w-40 py-1.5 text-xs"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>

      {withNote ? (
        <Input
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            setDirty(true);
          }}
          placeholder="Add a note…"
          aria-label="Note"
          className="w-40 py-1.5 text-xs"
        />
      ) : null}

      <button
        type="button"
        onClick={apply}
        disabled={saving || !dirty}
        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-deep disabled:opacity-40"
      >
        {saving ? <Loader2 className="animate-spin" size={13} /> : <Save size={13} />}
        Save
      </button>
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search…',
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
}) {
  return (
    <form
      className="relative w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <Search
        size={16}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="py-2 pl-9 text-sm"
        aria-label={placeholder}
      />
    </form>
  );
}

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-extrabold">{title}</h1>
        {description ? <p className="mt-1.5 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  hint,
  tone = 'neutral',
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'neutral' | 'cta';
}) {
  return (
    <div
      className={cn(
        'rounded-xl border p-5 shadow-soft',
        tone === 'cta' ? 'border-cta/40 bg-cta/10' : 'border-border bg-card',
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl font-extrabold text-primary">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
