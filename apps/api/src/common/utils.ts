import { BadRequestException, HttpStatus } from '@nestjs/common';
import { MAX_RESUME_BYTES, MAX_RESUME_LABEL, isAllowedResumeMime } from '@oak/validators';

/** URL-safe slug from arbitrary text. */
export const slugify = (value: string, maxLength = 80): string =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
    .replace(/-+$/g, '');

/** Escape user input before handing it to `$regex`. */
export const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const buildRegex = (value: string): RegExp => new RegExp(escapeRegex(value.trim()), 'i');

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
}

export const paginate = <T>(data: T[], total: number, page: number, limit: number): Paginated<T> => {
  const totalPages = limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1;
  return { data, total, page, limit, totalPages, hasNext: page < totalPages };
};

export const parseCsv = (value?: string): string[] =>
  (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export const addDays = (date: Date, days: number): Date =>
  new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

/* ──────────────────────────── file uploads ─────────────────────────── */

export class UnsupportedFileError extends BadRequestException {
  constructor(message: string) {
    super({ message, errors: [{ path: 'resume', message }] });
  }
}

export const RESUME_LIMITS = { fileSize: MAX_RESUME_BYTES };

/**
 * Validates a multer memory file against the resume policy (spec §6):
 * pdf/doc/docx, ≤ 5MB, non-empty.
 */
export const assertValidResume = (file?: Express.Multer.File): Express.Multer.File => {
  if (!file) {
    throw new UnsupportedFileError('Resume file is required (pdf, doc or docx, up to 5MB)');
  }
  if (!file.size) {
    throw new UnsupportedFileError('The uploaded resume file is empty');
  }
  if (file.size > MAX_RESUME_BYTES) {
    // Thrown as 400 here; multer itself rejects oversize streams with 413.
    throw new UnsupportedFileError(`Resume must be ${MAX_RESUME_LABEL} or smaller`);
  }
  if (!isAllowedResumeMime(file.mimetype)) {
    throw new UnsupportedFileError('Only PDF, DOC or DOCX resumes are accepted');
  }
  return file;
};

export const MAX_RESUME_MB = MAX_RESUME_LABEL;

/** Shape a Mongo duplicate-key error into a friendly 409 payload. */
export const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000;

export const conflict = (message: string) => ({
  statusCode: HttpStatus.CONFLICT,
  message,
});

export const toObjectIdString = (value: unknown): string => String(value ?? '');
