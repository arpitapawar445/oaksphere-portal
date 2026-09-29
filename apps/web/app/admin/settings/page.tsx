'use client';

import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/table';
import { useToast } from '@/components/toast';
import { Field, Input, Textarea } from '@/components/ui';
import { adminPatch, useAdminData, useSession } from '@/lib/admin';
import type { SiteSettings } from '@/lib/types';

const STAT_KEYS = [
  ['activeCandidates', 'Active candidates'],
  ['rolesClosed', 'Roles closed'],
  ['hiringPartners', 'Hiring partners'],
  ['cities', 'Cities served'],
  ['avgTimeToHire', 'Average time to hire'],
  ['shortlistSlaHours', 'Shortlist SLA (hours)'],
  ['candidateNetwork', 'Candidate network'],
] as const;

const TAGLINE_KEYS = [
  ['primary', 'Primary tagline'],
  ['secondary', 'Hero headline'],
  ['motto', 'Motto'],
] as const;

const CASE_KEYS = [
  ['title', 'Case study title'],
  ['roles', 'Roles closed'],
  ['days', 'Days to close'],
  ['cities', 'Cities covered'],
  ['joiningRatio', 'Joining ratio'],
] as const;

const SOCIAL_KEYS = [
  ['linkedin', 'LinkedIn'],
  ['instagram', 'Instagram'],
  ['facebook', 'Facebook'],
  ['x', 'X'],
  ['youtube', 'YouTube'],
] as const;

type Draft = SiteSettings & { caseStudyBody: string };

export default function AdminSettingsPage() {
  const { token } = useSession();
  const toast = useToast();
  const { data, loading, reload } = useAdminData<SiteSettings>('/admin/settings', token);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setDraft({ ...data, caseStudyBody: String(data.caseStudy?.body ?? '') });
    }
  }, [data]);

  if (loading && !draft) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="animate-spin" size={16} />
        Loading settings…
      </div>
    );
  }

  if (!draft) {
    return (
      <AdminPageHeader
        title="Site settings"
        description="Could not load settings. Check that the API is running and you are signed in."
      />
    );
  }

  const setScalar = (key: keyof SiteSettings, value: string) =>
    setDraft((current) => (current ? { ...current, [key]: value } : current));

  const setNested = (
    key: 'socials' | 'stats' | 'taglines' | 'caseStudy',
    field: string,
    value: string,
  ) =>
    setDraft((current) =>
      current ? { ...current, [key]: { ...current[key], [field]: value } } : current,
    );

  const save = async () => {
    if (!token || !draft) return;
    setSaving(true);
    try {
      const payload = {
        sitePhone: draft.sitePhone,
        whatsapp: draft.whatsapp,
        email: draft.email,
        coverage: draft.coverage,
        addressLine: draft.addressLine,
        socials: draft.socials,
        stats: draft.stats,
        taglines: draft.taglines,
        caseStudy: { ...draft.caseStudy, body: draft.caseStudyBody },
      };

      const result = await adminPatch('/admin/settings', payload, token);
      if (result.ok) {
        toast.success('Settings saved', 'The website picks these up on the next request.');
        await reload();
      } else {
        toast.error('Could not save settings', result.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Site settings"
        description="Nothing on the website is hardcoded — phone numbers, stats and taglines all come from here."
        actions={
          <button
            type="button"
            onClick={save}
            className="btn-cta px-5 py-2.5 text-sm"
            disabled={saving}
          >
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            Save changes
          </button>
        }
      />

      <div className="space-y-6">
        <section className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-extrabold">Contact details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Phone" htmlFor="sitePhone">
              <Input
                id="sitePhone"
                value={draft.sitePhone}
                onChange={(event) => setScalar('sitePhone', event.target.value)}
              />
            </Field>
            <Field label="WhatsApp link" htmlFor="whatsapp" hint="https://wa.me/91XXXXXXXXXX">
              <Input
                id="whatsapp"
                value={draft.whatsapp}
                onChange={(event) => setScalar('whatsapp', event.target.value)}
              />
            </Field>
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                type="email"
                value={draft.email}
                onChange={(event) => setScalar('email', event.target.value)}
              />
            </Field>
            <Field label="Coverage line" htmlFor="coverage">
              <Input
                id="coverage"
                value={draft.coverage}
                onChange={(event) => setScalar('coverage', event.target.value)}
              />
            </Field>
            <Field label="Address line" htmlFor="addressLine" className="sm:col-span-2">
              <Input
                id="addressLine"
                value={draft.addressLine ?? ''}
                onChange={(event) => setScalar('addressLine', event.target.value)}
              />
            </Field>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-extrabold">Stats band</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Shown in the hero, about page and footer. Keep the suffixes (+, days) so the layout holds.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STAT_KEYS.map(([key, label]) => (
              <Field key={key} label={label} htmlFor={`stat-${key}`}>
                <Input
                  id={`stat-${key}`}
                  value={draft.stats?.[key] ?? ''}
                  onChange={(event) => setNested('stats', key, event.target.value)}
                />
              </Field>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-extrabold">Taglines</h2>
          <div className="mt-4 grid gap-4">
            {TAGLINE_KEYS.map(([key, label]) => (
              <Field key={key} label={label} htmlFor={`tag-${key}`}>
                <Input
                  id={`tag-${key}`}
                  value={draft.taglines?.[key] ?? ''}
                  onChange={(event) => setNested('taglines', key, event.target.value)}
                />
              </Field>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-extrabold">Case study</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {CASE_KEYS.map(([key, label]) => (
              <Field key={key} label={label} htmlFor={`case-${key}`}>
                <Input
                  id={`case-${key}`}
                  value={draft.caseStudy?.[key] ?? ''}
                  onChange={(event) => setNested('caseStudy', key, event.target.value)}
                />
              </Field>
            ))}
            <Field label="Case study body" htmlFor="case-body" className="sm:col-span-2">
              <Textarea
                id="case-body"
                rows={4}
                value={draft.caseStudyBody}
                onChange={(event) =>
                  setDraft((current) =>
                    current ? { ...current, caseStudyBody: event.target.value } : current,
                  )
                }
              />
            </Field>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-extrabold">Social profiles</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {SOCIAL_KEYS.map(([key, label]) => (
              <Field key={key} label={label} htmlFor={`social-${key}`}>
                <Input
                  id={`social-${key}`}
                  value={draft.socials?.[key] ?? ''}
                  onChange={(event) => setNested('socials', key, event.target.value)}
                />
              </Field>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
