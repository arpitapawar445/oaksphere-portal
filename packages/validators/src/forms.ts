import { z } from 'zod';
import {
  emailSchema,
  honeypotSchema,
  nameSchema,
  optionalText,
  phoneSchema,
  queryNumber,
  queryString,
  requiredText,
} from './common';

/** `POST /employer-enquiries` — /employers page. */
export const employerEnquirySchema = z.object({
  company: requiredText('Company name', 140),
  contactName: nameSchema('Contact name'),
  email: emailSchema,
  phone: phoneSchema,
  jobTitle: requiredText('Job title', 140),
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
  location: optionalText(120),
  serviceType: optionalText(80),
  message: optionalText(3000),
  source: optionalText(60),
  ...honeypotSchema,
});

/** `POST /candidate-applications` — /candidates page (multipart, resume file). */
export const candidateApplicationSchema = z.object({
  fullName: nameSchema('Full name'),
  phone: phoneSchema,
  email: emailSchema,
  preferredRole: requiredText('Preferred role', 140),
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
  currentCity: optionalText(80),
  skills: optionalText(600),
  message: optionalText(3000),
  source: optionalText(60),
  ...honeypotSchema,
});

/** `POST /contact-messages` — /contact page. */
export const contactMessageSchema = z.object({
  name: nameSchema('Name'),
  phone: phoneSchema,
  email: emailSchema,
  company: optionalText(140),
  subject: requiredText('Subject', 180),
  city: optionalText(80),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(4000, 'Message is too long'),
  source: optionalText(60),
  ...honeypotSchema,
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'qualified', 'closed']).optional(),
  assignedTo: optionalText(120),
  note: optionalText(2000),
});

export const applicationStatusSchema = z.enum([
  'applied',
  'screening',
  'interview',
  'offered',
  'hired',
  'rejected',
]);

export const applicationUpdateSchema = z.object({
  status: applicationStatusSchema.optional(),
  assignedTo: optionalText(120),
  note: optionalText(2000),
});

export const messageUpdateSchema = z.object({
  status: z.enum(['new', 'read', 'replied']).optional(),
  assignedTo: optionalText(120),
  note: optionalText(2000),
});

export const candidateStatusSchema = z.enum([
  'new',
  'contacted',
  'shortlisted',
  'placed',
  'rejected',
]);

export const candidateUpdateSchema = z.object({
  status: candidateStatusSchema.optional(),
  assignedTo: optionalText(120),
  note: optionalText(2000),
});

export const inboxQuerySchema = z.object({
  status: z.string().trim().optional(),
  q: queryString(),
  page: queryNumber(1),
  limit: queryNumber(20),
});

export type EmployerEnquiryInput = z.infer<typeof employerEnquirySchema>;
export type CandidateApplicationInput = z.infer<typeof candidateApplicationSchema>;
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
