'use client';

import { useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useToast } from '@/components/toast';
import { Field, Input, Select, Textarea } from '@/components/ui';
import { adminDelete, adminPatch, adminPost, rowsOf, useAdminData } from '@/lib/admin';
import { AdminPageHeader, AdminTable, Pill, type Column } from './table';

export type FieldType = 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'csv';

export interface ResourceField {
  name: string;
  label: string;
  type?: FieldType;
  options?: readonly string[];
  required?: boolean;
  hint?: string;
  placeholder?: string;
}

export interface ResourceConfig {
  title: string;
  description: string;
  /** GET — either a paginated envelope or a bare array. */
  listPath: string;
  createPath: string;
  updatePath: (id: string) => string;
  removePath: (id: string) => string;
  listShape: 'array' | 'paginated';
  fields: ResourceField[];
  columns: Column<Record<string, unknown>>[];
  nameOf: (row: Record<string, unknown>) => string;
  allowCreate?: boolean;
  allowDelete?: boolean;
}

type Row = Record<string, unknown>;

const isEmpty = (value: unknown): boolean =>
  value === undefined || value === null || value === '' ||
  (Array.isArray(value) && value.length === 0);

const toFormValues = (fields: ResourceField[], row: Row | null): Record<string, string | boolean> => {
  const values: Record<string, string | boolean> = {};
  for (const field of fields) {
    const raw = row?.[field.name];
    if (field.type === 'checkbox') values[field.name] = Boolean(raw);
    else if (field.type === 'csv') values[field.name] = Array.isArray(raw) ? raw.join(', ') : String(raw ?? '');
    else if (raw === undefined || raw === null) values[field.name] = '';
    else values[field.name] = String(raw);
  }
  return values;
};

const toPayload = (
  fields: ResourceField[],
  values: Record<string, string | boolean>,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};
  for (const field of fields) {
    const raw = values[field.name];
    if (field.type === 'checkbox') payload[field.name] = Boolean(raw);
    else if (field.type === 'number') payload[field.name] = raw === '' ? undefined : Number(raw);
    else if (field.type === 'csv') {
      payload[field.name] = String(raw ?? '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    } else payload[field.name] = raw;
  }
  return payload;
};

export function ResourceManager({ config, token }: { config: ResourceConfig; token: string }) {
  const toast = useToast();
  const { data, loading, reload } = useAdminData<unknown>(config.listPath, token);
  const { rows, total } = rowsOf<Row>(data);

  const [editing, setEditing] = useState<Row | null>(null);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const startCreate = () => {
    setEditing(null);
    setValues(toFormValues(config.fields, null));
    setErrors({});
    setOpen(true);
  };

  const startEdit = (row: Row) => {
    setEditing(row);
    setValues(toFormValues(config.fields, row));
    setErrors({});
    setOpen(true);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = toPayload(config.fields, values);

    for (const field of config.fields) {
      if (field.required && isEmpty(payload[field.name])) {
        setErrors({ [field.name]: `${field.label} is required` });
        return;
      }
    }
    setErrors({});
    setSaving(true);

    try {
      const id = editing ? String(editing._id) : '';
      const result = editing
        ? await adminPatch(config.updatePath(id), payload, token)
        : await adminPost(config.createPath, payload, token);

      if (!result.ok) {
        if (result.errors?.length) {
          setErrors(
            result.errors.reduce<Record<string, string>>((acc, error) => {
              acc[error.path] = error.message;
              return acc;
            }, {}),
          );
        }
        toast.error(editing ? 'Could not save changes' : 'Could not create record', result.message);
        return;
      }

      toast.success(editing ? 'Saved' : 'Created', config.title.replace(/s$/, '') + ' updated.');
      setOpen(false);
      await reload();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: Row) => {
    const id = String(row._id);
    if (!window.confirm(`Delete “${config.nameOf(row)}”? This cannot be undone.`)) return;
    const result = await adminDelete(config.removePath(id), token);
    if (result.ok) {
      toast.success('Deleted', config.nameOf(row));
      await reload();
    } else {
      toast.error('Could not delete', result.message);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={config.title}
        description={config.description}
        actions={
          <div className="flex items-center gap-3">
            {config.listShape === 'paginated' ? (
              <Pill tone="neutral">{total} records</Pill>
            ) : (
              <Pill tone="neutral">{total} records</Pill>
            )}
            {config.allowCreate === false ? null : (
              <button type="button" onClick={startCreate} className="btn-cta px-4 py-2.5 text-sm">
                <Plus size={16} />
                New
              </button>
            )}
          </div>
        }
      />

      {open ? (
        <form
          onSubmit={submit}
          className="mb-6 rounded-xl border border-border bg-card p-6 shadow-card"
          noValidate
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold">
              {editing ? `Edit ${config.nameOf(editing)}` : `New ${config.title.toLowerCase().replace(/s$/, '')}`}
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close editor"
              className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-secondary"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map((field) => {
              const id = `res-${field.name}`;
              const error = errors[field.name];
              const value = values[field.name];

              if (field.type === 'textarea') {
                return (
                  <Field
                    key={field.name}
                    label={field.label}
                    htmlFor={id}
                    error={error}
                    hint={field.hint}
                    required={field.required}
                    className="sm:col-span-2"
                  >
                    <Textarea
                      id={id}
                      rows={5}
                      value={String(value ?? '')}
                      placeholder={field.placeholder}
                      invalid={!!error}
                      onChange={(event) =>
                        setValues((current) => ({ ...current, [field.name]: event.target.value }))
                      }
                    />
                  </Field>
                );
              }

              if (field.type === 'select') {
                return (
                  <Field key={field.name} label={field.label} htmlFor={id} error={error} hint={field.hint} required={field.required}>
                    <Select
                      id={id}
                      value={String(value ?? '')}
                      invalid={!!error}
                      onChange={(event) =>
                        setValues((current) => ({ ...current, [field.name]: event.target.value }))
                      }
                    >
                      <option value="">— none —</option>
                      {(field.options ?? []).map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                  </Field>
                );
              }

              if (field.type === 'checkbox') {
                return (
                  <div key={field.name} className="flex items-center gap-3 sm:col-span-2">
                    <input
                      id={id}
                      type="checkbox"
                      checked={Boolean(value)}
                      onChange={(event) =>
                        setValues((current) => ({ ...current, [field.name]: event.target.checked }))
                      }
                      className="h-4 w-4 rounded border-input text-cta focus:ring-cta/40"
                    />
                    <label htmlFor={id} className="text-sm font-semibold text-primary">
                      {field.label}
                    </label>
                  </div>
                );
              }

              return (
                <Field
                  key={field.name}
                  label={field.label}
                  htmlFor={id}
                  error={error}
                  hint={field.hint}
                  required={field.required}
                  className={field.type === 'csv' ? 'sm:col-span-2' : undefined}
                >
                  <Input
                    id={id}
                    type={field.type === 'number' ? 'number' : 'text'}
                    value={String(value ?? '')}
                    placeholder={field.placeholder}
                    invalid={!!error}
                    onChange={(event) =>
                      setValues((current) => ({ ...current, [field.name]: event.target.value }))
                    }
                  />
                </Field>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button type="submit" className="btn-cta px-5 py-2.5 text-sm" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" size={16} /> : null}
              {editing ? 'Save changes' : 'Create'}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn-outline px-5 py-2.5 text-sm">
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <AdminTable
        columns={config.columns}
        rows={rows}
        loading={loading}
        keyOf={(row) => String(row._id)}
        actions={(row) => (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => startEdit(row)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary transition hover:border-cta hover:text-cta"
            >
              <Pencil size={13} />
              Edit
            </button>
            {config.allowDelete === false ? null : (
              <button
                type="button"
                onClick={() => remove(row)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:border-red-400"
              >
                <Trash2 size={13} />
                Delete
              </button>
            )}
          </div>
        )}
      />
    </div>
  );
}
