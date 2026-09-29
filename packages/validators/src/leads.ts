import { z } from 'zod';
import {
  emailSchema,
  honeypotSchema,
  nameSchema,
  optionalText,
  phoneSchema,
  queryNumber,
  queryString,
} from './common';

/** `POST /leads` with `type: "employer"` — homepage Quick Inquiry "I'm Hiring". */
export const employerLeadSchema = z.object({
  type: z.literal('employer'),
  source: optionalText(60),
  company: z
    .string()
    .trim()
    .min(2, 'Company name is required')
    .max(140, 'Company name is too long'),
  name: nameSchema('Contact name'),
  phone: phoneSchema,
  email: emailSchema,
  role: z.string().trim().min(2, 'Role is required').max(140, 'Role is too long'),
  openings: z
    .union([z.string(), z.number()])
    .transform((value, ctx) => {
      const parsed = Number(value);
      if (Number.isNaN(parsed) || parsed < 1 || parsed > 10000) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Openings must be between 1 and 10000' });
        return z.NEVER;
      }
      return Math.floor(parsed);
    }),
  brief: optionalText(2000),
  ...honeypotSchema,
});

/** `POST /leads` with `type: "candidate"` — homepage Quick Inquiry "I'm Job-Seeking". */
export const candidateLeadSchema = z.object({
  type: z.literal('candidate'),
  source: optionalText(60),
  name: nameSchema('Full name'),
  phone: phoneSchema,
  email: emailSchema,
  role: z.string().trim().min(2, 'Preferred role is required').max(140, 'Role is too long'),
  experience: z
    .union([z.string(), z.number()])
    .transform((value, ctx) => {
      const parsed = Number(value);
      if (Number.isNaN(parsed) || parsed < 0 || parsed > 60) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Experience must be between 0 and 60 years' });
        return z.NEVER;
      }
      return parsed;
    }),
  skills: optionalText(500),
  message: optionalText(2000),
  ...honeypotSchema,
});

/** `POST /leads` from the consultation modal. */
export const modalLeadSchema = z.object({
  type: z.literal('modal'),
  source: optionalText(60),
  name: nameSchema('Name'),
  phone: phoneSchema,
  email: emailSchema,
  company: optionalText(140),
  need: optionalText(1000),
  ...honeypotSchema,
});

/** `POST /leads` from the "OAKsphere Platform · Coming 2026" teaser. */
export const earlyAccessLeadSchema = z.object({
  type: z.literal('early-access'),
  source: optionalText(60),
  name: nameSchema('Name'),
  email: emailSchema,
  company: optionalText(140),
  interest: optionalText(500),
  ...honeypotSchema,
});

export const leadSchema = z.discriminatedUnion('type', [
  employerLeadSchema,
  candidateLeadSchema,
  modalLeadSchema,
  earlyAccessLeadSchema,
]);

export type LeadInput = z.infer<typeof leadSchema>;
export type EmployerLeadInput = z.infer<typeof employerLeadSchema>;
export type CandidateLeadInput = z.infer<typeof candidateLeadSchema>;
export type ModalLeadInput = z.infer<typeof modalLeadSchema>;
export type EarlyAccessLeadInput = z.infer<typeof earlyAccessLeadSchema>;

/** `PATCH /admin/leads/:id` */
export const leadUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'qualified', 'closed', 'spam']).optional(),
  assignedTo: optionalText(120),
  note: optionalText(2000),
});

export const leadListQuerySchema = z.object({
  type: z.enum(['employer', 'candidate', 'modal', 'early-access']).optional(),
  status: z.enum(['new', 'contacted', 'qualified', 'closed', 'spam']).optional(),
  q: queryString(),
  page: queryNumber(1),
  limit: queryNumber(20),
});
