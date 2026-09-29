'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { cn, Input, Select } from '@/components/ui';

const TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote', 'gig'] as const;
const EXPERIENCE = [
  { value: '1', label: '1+ years' },
  { value: '3', label: '3+ years' },
  { value: '5', label: '5+ years' },
  { value: '8', label: '8+ years' },
  { value: '12', label: '12+ years' },
] as const;
const SALARIES = [
  { value: '300000', label: '₹3 LPA+' },
  { value: '600000', label: '₹6 LPA+' },
  { value: '1000000', label: '₹10 LPA+' },
  { value: '1500000', label: '₹15 LPA+' },
  { value: '2500000', label: '₹25 LPA+' },
] as const;
const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'relevance', label: 'Best match' },
  { value: 'salary_desc', label: 'Salary: high to low' },
  { value: 'salary_asc', label: 'Salary: low to high' },
] as const;

export function JobFilters({
  cities,
  industries,
  total,
}: {
  cities: string[];
  industries: string[];
  total: number;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [term, setTerm] = useState(params.get('q') ?? '');

  useEffect(() => {
    setTerm(params.get('q') ?? '');
  }, [params]);

  const update = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (!value) next.delete(key);
      else next.set(key, value);
    }
    next.delete('page');
    const query = next.toString();
    router.push(query ? `/jobs?${query}` : '/jobs', { scroll: false });
  };

  const activeCount = ['q', 'city', 'industry', 'type', 'exp', 'salaryMin'].filter((key) =>
    params.get(key),
  ).length;

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-soft sm:p-5">
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          update({ q: term.trim() || undefined });
        }}
      >
        <div className="relative flex-1">
          <Search
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search by role, skill or keyword"
            aria-label="Search jobs"
            className="pl-10"
          />
        </div>
        <button type="submit" className="btn-primary px-5 py-2.5 text-sm">
          Search
        </button>
      </form>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <FilterSelect
          label="City"
          value={params.get('city') ?? ''}
          placeholder="All cities"
          options={cities.map((city) => ({ value: city, label: city }))}
          onChange={(value) => update({ city: value || undefined })}
        />
        <FilterSelect
          label="Industry"
          value={params.get('industry') ?? ''}
          placeholder="All industries"
          options={industries.map((industry) => ({ value: industry, label: industry }))}
          onChange={(value) => update({ industry: value || undefined })}
        />
        <FilterSelect
          label="Experience"
          value={params.get('exp') ?? ''}
          placeholder="Any experience"
          options={EXPERIENCE.map((item) => ({ value: item.value, label: item.label }))}
          onChange={(value) => update({ exp: value || undefined })}
        />
        <FilterSelect
          label="Minimum salary"
          value={params.get('salaryMin') ?? ''}
          placeholder="Any salary"
          options={SALARIES.map((item) => ({ value: item.value, label: item.label }))}
          onChange={(value) => update({ salaryMin: value || undefined })}
        />
        <FilterSelect
          label="Employment type"
          value={params.get('type') ?? ''}
          placeholder="Any type"
          options={TYPES.map((type) => ({ value: type, label: type.replace('-', ' ') }))}
          onChange={(value) => update({ type: value || undefined })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-primary">{total}</span> role{total === 1 ? '' : 's'} match
          {activeCount ? ` · ${activeCount} filter${activeCount === 1 ? '' : 's'} active` : ''}
        </p>
        <div className="flex items-center gap-2">
          {activeCount ? (
            <button
              type="button"
              onClick={() => router.push('/jobs', { scroll: false })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-muted-foreground transition hover:text-primary"
            >
              <X size={15} />
              Clear filters
            </button>
          ) : null}
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="sr-only sm:not-sr-only">Sort</span>
            <Select
              value={params.get('sort') ?? 'newest'}
              onChange={(event) => update({ sort: event.target.value })}
              className="w-auto py-2 text-sm"
              aria-label="Sort jobs"
            >
              {SORTS.map((sort) => (
                <option key={sort.value} value={sort.value}>
                  {sort.label}
                </option>
              ))}
            </Select>
          </label>
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  placeholder,
  options,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <Select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn('py-2 text-sm', !value && 'text-muted-foreground')}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  );
}
