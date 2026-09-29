import { z } from 'zod';
import {
  csvToArray,
  honeypotSchema,
  objectIdSchema,
  optionalText,
  paginationSchema,
  queryNumber,
  queryString,
  requiredText,
} from './common';

export const EMPLOYMENT_TYPES = [
  'full-time',
  'part-time',
  'contract',
  'internship',
  'remote',
  'gig',
] as const;

export const JOB_STATUSES = ['published', 'draft', 'closed'] as const;

export const JOB_SORTS = ['newest', 'oldest', 'salary_desc', 'salary_asc', 'relevance'] as const;

export const employmentTypeSchema = z.enum(EMPLOYMENT_TYPES);
export const jobStatusSchema = z.enum(JOB_STATUSES);

const numberField = (label: string, min: number, max: number) =>
  z
    .union([z.string(), z.number()])
    .transform((value, ctx) => {
      const parsed = Number(value);
      if (Number.isNaN(parsed) || parsed < min || parsed > max) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${label} must be between ${min} and ${max}` });
        return z.NEVER;
      }
      return parsed;
    });

/** Shared job payload — `POST /jobs` adds cross-field checks, `PATCH` makes it partial. */
const jobBaseSchema = z.object({
    title: requiredText('Job title', 160),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase, hyphen-separated')
      .max(160)
      .optional(),
    companyType: optionalText(160),
    clientName: optionalText(160),
    city: requiredText('City', 80),
    state: optionalText(80),
    industry: requiredText('Industry', 80),
    employmentType: employmentTypeSchema,
    experienceMin: numberField('Minimum experience', 0, 60),
    experienceMax: numberField('Maximum experience', 0, 60),
    salaryMin: numberField('Minimum salary', 0, 100000000),
    salaryMax: numberField('Maximum salary', 0, 100000000),
    salaryCurrency: z.string().trim().default('INR'),
    salaryPeriod: z.enum(['month', 'year']).default('year'),
    description: requiredText('Description', 8000),
    responsibilities: z.array(z.string().trim().min(1)).max(30).default([]),
    skills: csvToArray(40),
    perks: csvToArray(20),
    openings: numberField('Openings', 1, 1000),
    status: jobStatusSchema.default('draft'),
    isUrgent: z.boolean().default(false),
    postedAt: z.coerce.date().optional(),
  });

export const jobCreateSchema = jobBaseSchema
  .refine((data) => data.experienceMax >= data.experienceMin, {
    message: 'Maximum experience cannot be lower than minimum experience',
    path: ['experienceMax'],
  })
  .refine((data) => data.salaryMax >= data.salaryMin, {
    message: 'Maximum salary cannot be lower than minimum salary',
    path: ['salaryMax'],
  });

/** `PATCH /jobs/:id` — every field optional, no cross-field checks. */
export const jobUpdateSchema = jobBaseSchema.partial();

export const jobListQuerySchema = z.object({
  q: queryString(),
  city: queryString(),
  industry: queryString(),
  type: employmentTypeSchema.optional(),
  status: jobStatusSchema.optional(),
  exp: queryNumber(),
  salaryMin: queryNumber(),
  sort: z.enum(JOB_SORTS).optional().default('newest'),
  ...paginationSchema,
});

export type JobCreateInput = z.infer<typeof jobCreateSchema>;
export type JobUpdateInput = z.infer<typeof jobUpdateSchema>;
export type JobListQuery = z.infer<typeof jobListQuerySchema>;

/** `POST /applications` (multipart; resume handled by multer, not Zod). */
export const jobApplicationSchema = z.object({
  jobId: objectIdSchema,
  name: requiredText('Full name', 80),
  phone: z.string().trim().min(1, 'Phone number is required'),
  email: z.string().trim().min(1, 'Email is required').toLowerCase().email('Enter a valid email address'),
  coverNote: optionalText(2000),
  currentCtc: optionalText(40),
  expectedCtc: optionalText(40),
  noticePeriod: optionalText(40),
  ...honeypotSchema,
});

export type JobApplicationInput = z.infer<typeof jobApplicationSchema>;
