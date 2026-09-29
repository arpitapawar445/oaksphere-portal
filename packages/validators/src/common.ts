import { z, ZodError } from 'zod';

/** Field-level validation failure shared by the API envelope and inline form errors. */
export interface FieldError {
  path: string;
  message: string;
}

/** Flatten a ZodError into `{ path, message }` pairs the UI can map onto inputs. */
export const formatZodError = (error: ZodError): FieldError[] =>
  error.issues.map((issue) => ({
    path: issue.path.length ? issue.path.join('.') : '_root',
    message: issue.message,
  }));

/** Strip every non-digit character. */
export const stripDigits = (value: string): string => value.replace(/\D/g, '');

/**
 * Normalise an Indian mobile number to canonical `+91XXXXXXXXXX`.
 * Accepts `9860500768`, `+91 98605 00768`, `919860500768`, `098605-00768`.
 */
export const normalizePhone = (value: string): string | null => {
  let digits = stripDigits(value).replace(/^0+/, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
};

export const phoneSchema = z
  .string({ required_error: 'Phone number is required', invalid_type_error: 'Phone number is required' })
  .trim()
  .min(1, 'Phone number is required')
  .transform((value, ctx) => {
    const normalised = normalizePhone(value);
    if (!normalised) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid 10-digit Indian mobile number',
      });
      return z.NEVER;
    }
    return normalised;
  });

export const emailSchema = z
  .string({ required_error: 'Email is required', invalid_type_error: 'Email is required' })
  .trim()
  .min(1, 'Email is required')
  .toLowerCase()
  .email('Enter a valid email address')
  .max(160, 'Email is too long');

export const nameSchema = (label = 'Name') =>
  z
    .string({ required_error: `${label} is required`, invalid_type_error: `${label} is required` })
    .trim()
    .min(2, `${label} must be at least 2 characters`)
    .max(80, `${label} is too long`);

/** Trimmed optional text. Empty strings collapse to `undefined`. */
export const optionalText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer`)
    .optional()
    .transform((value) => (value && value.length ? value : undefined));

export const requiredText = (label: string, max = 200) =>
  z
    .string({ required_error: `${label} is required`, invalid_type_error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} is too long`);

/** Hidden anti-spam field. Bots fill it, humans never see it. */
export const honeypotSchema = {
  hp: z
    .string()
    .max(0, 'Spam detected')
    .optional()
    .transform((v) => v ?? ''),
};

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-f\d]{24}$/i, 'Invalid id');

/** Query-string booleans / numbers arrive as strings. */
export const queryNumber = (fallback?: number) =>
  z
    .union([z.string(), z.number()])
    .optional()
    .transform((value, ctx) => {
      if (value === undefined || value === '') return fallback;
      const parsed = Number(value);
      if (Number.isNaN(parsed)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Must be a number' });
        return z.NEVER;
      }
      return parsed;
    });

export const queryString = () =>
  z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length ? value : undefined));

/** Accepts "a,b" / ["a","b"] / "a" and always yields a clean string[]. */
export const csvToArray = (max = 40) =>
  z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((value) => {
      if (value === undefined) return [] as string[];
      const list = Array.isArray(value) ? value : value.split(',');
      return list
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
        .slice(0, max);
    });

export const paginationSchema = {
  page: queryNumber(1).transform((n) => (n && n > 0 ? Math.floor(n) : 1)),
  limit: queryNumber(12).transform((n) => (n && n > 0 ? Math.min(Math.floor(n), 50) : 12)),
};

export const urlSchema = z
  .string()
  .trim()
  .url('Enter a valid URL')
  .optional();

export type Phone = z.infer<typeof phoneSchema>;
export type Email = z.infer<typeof emailSchema>;
