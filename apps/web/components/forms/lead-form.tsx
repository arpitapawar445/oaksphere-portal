'use client';

import { useRef, useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { formatZodError } from '@oak/validators';
import type { ZodTypeAny } from 'zod';
import type { ApiResult } from '@/lib/api';
import { apiPostForm, toFieldErrors } from '@/lib/api';
import { useToast } from '@/components/toast';
import { cn, Field, Honeypot, Input, Select, Textarea } from '@/components/ui';

export interface FormField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'number' | 'textarea' | 'select';
  placeholder?: string;
  required?: boolean;
  options?: readonly string[];
  hint?: string;
  rows?: number;
  /** Tailwind grid span, e.g. `sm:col-span-2`. */
  span?: string;
}

export interface FileField {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  accept?: string;
  /**
   * Opt-in resume autofill: when set, choosing a file POSTs it here and fills
   * empty inputs from the response. Absent everywhere else, so other forms
   * behave exactly as before.
   */
  parseEndpoint?: string;
}

export interface LeadFormProps {
  fields: FormField[];
  schema: ZodTypeAny;
  /** Transport for this funnel — returns the API envelope. */
  onSubmit: (values: Record<string, unknown>, file?: File) => Promise<ApiResult<unknown>>;
  submitLabel: string;
  submittingLabel?: string;
  successTitle: string;
  successBody: string;
  fileField?: FileField;
  /** Extra hidden values merged into the payload (e.g. `type`). */
  hiddenValues?: Record<string, string>;
  note?: ReactNode;
  columns?: 1 | 2;
  className?: string;
  onSuccess?: () => void;
}

/**
 * One form implementation for every funnel: shared Zod schema for inline errors,
 * API error mapping, double-submit protection and toast feedback.
 */
export function LeadForm({
  fields,
  schema,
  onSubmit,
  submitLabel,
  submittingLabel = 'Sending…',
  successTitle,
  successBody,
  fileField,
  hiddenValues,
  note,
  columns = 2,
  className,
  onSuccess,
}: LeadFormProps) {
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [file, setFile] = useState<File | undefined>();
  const [parseStatus, setParseStatus] = useState<string | null>(null);

  /**
   * Resume autofill: read the file in memory, fill only inputs the candidate
   * has not typed into yet, and never block submit. Any failure degrades to
   * the old manual flow — the file itself still travels with the submit.
   */
  const handleFileChange = async (selected?: File) => {
    setFile(selected);
    setParseStatus(null);
    if (!selected || !fileField?.parseEndpoint || !formRef.current) return;

    setParseStatus('Reading your resume…');
    try {
      const form = new FormData();
      form.append(fileField.name, selected);
      const result = await apiPostForm<{
        ok: boolean;
        parsed?: Record<string, unknown>;
        found?: string[];
        note?: string;
      }>(fileField.parseEndpoint, form);

      const parsed = result.ok ? (result.data?.parsed ?? {}) : {};
      const entries = Object.entries(parsed).filter(
        ([, value]) => value !== undefined && value !== null && String(value).length > 0,
      );
      if (!entries.length) {
        setParseStatus(
          result.ok
            ? 'Could not pick out details — please fill the fields manually.'
            : null,
        );
        return;
      }

      let filled = 0;
      for (const [name, value] of entries) {
        const input = formRef.current.querySelector<HTMLInputElement | HTMLTextAreaElement>(
          `[name="${CSS.escape(name)}"]`,
        );
        if (input && input.value.trim().length === 0) {
          input.value = String(value);
          filled += 1;
        }
      }
      // Clear stale inline errors for fields we just filled.
      if (filled) {
        setFieldErrors((previous) => {
          const next = { ...previous };
          for (const [name] of entries) delete next[name];
          return next;
        });
        toast.success(
          'Resume read',
          `Filled ${filled} field${filled === 1 ? '' : 's'} from your resume — please verify.`,
        );
        setParseStatus(null);
      } else {
        setParseStatus('Resume read — your typed values were kept as-is.');
      }
    } catch {
      // Manual entry still works; the submit sends the file regardless.
      setParseStatus(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Guard against double submit (double click / slow network).
    if (submitting) return;

    const formData = new FormData(event.currentTarget);
    const raw: Record<string, unknown> = { ...hiddenValues };

    for (const field of fields) {
      const value = formData.get(field.name);
      raw[field.name] = typeof value === 'string' ? value : '';
    }
    if (hiddenValues?.type) raw.type = hiddenValues.type;

    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const errors = formatZodError(parsed.error);
      setFieldErrors(toFieldErrors(errors));
      toast.error('Please check the highlighted fields', errors[0]?.message);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const result = await onSubmit(parsed.data as Record<string, unknown>, file);

      if (!result.ok) {
        if (result.errors?.length) setFieldErrors(toFieldErrors(result.errors));
        toast.error(result.waking ? 'Server is waking up' : 'Could not send', result.message);
        return;
      }

      toast.success(successTitle, successBody);
      formRef.current?.reset();
      setFile(undefined);
      onSuccess?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className={cn('relative', className)}
      aria-busy={submitting}
    >
      <Honeypot />

      <div className={cn('grid gap-4', columns === 2 && 'sm:grid-cols-2')}>
        {fields.map((field) => {
          const id = `field-${field.name}`;
          const error = fieldErrors[field.name];

          if (field.type === 'textarea') {
            return (
              <Field
                key={field.name}
                label={field.label}
                htmlFor={id}
                error={error}
                hint={field.hint}
                required={field.required}
                className={field.span ?? 'sm:col-span-2'}
              >
                <Textarea
                  id={id}
                  name={field.name}
                  rows={field.rows ?? 4}
                  placeholder={field.placeholder}
                  invalid={!!error}
                />
              </Field>
            );
          }

          if (field.type === 'select') {
            return (
              <Field
                key={field.name}
                label={field.label}
                htmlFor={id}
                error={error}
                hint={field.hint}
                required={field.required}
                className={field.span}
              >
                <Select id={id} name={field.name} invalid={!!error} defaultValue="">
                  <option value="" disabled>
                    {field.placeholder ?? 'Select an option'}
                  </option>
                  {(field.options ?? []).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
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
              className={field.span}
            >
              <Input
                id={id}
                name={field.name}
                type={field.type ?? 'text'}
                inputMode={field.type === 'tel' ? 'tel' : undefined}
                placeholder={field.placeholder}
                invalid={!!error}
                autoComplete={field.name === 'email' ? 'email' : undefined}
              />
            </Field>
          );
        })}

        {fileField ? (
          <Field
            label={fileField.label}
            htmlFor={`file-${fileField.name}`}
            error={fieldErrors[fileField.name]}
            hint={fileField.hint ?? 'PDF, DOC or DOCX up to 5MB'}
            required={fileField.required}
            className="sm:col-span-2"
          >
            <Input
              id={`file-${fileField.name}`}
              name={fileField.name}
              type="file"
              accept={fileField.accept ?? '.pdf,.doc,.docx'}
              invalid={!!fieldErrors[fileField.name]}
              onChange={(event) => void handleFileChange(event.target.files?.[0])}
              className="cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-primary"
            />
            {parseStatus ? (
              <p className="mt-1.5 text-xs text-muted-foreground" role="status">
                {parseStatus}
              </p>
            ) : null}
          </Field>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" className="btn-cta w-full sm:w-auto" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              {submittingLabel}
            </>
          ) : (
            submitLabel
          )}
        </button>
        {note ? <div className="text-xs text-muted-foreground">{note}</div> : null}
      </div>
    </form>
  );
}
