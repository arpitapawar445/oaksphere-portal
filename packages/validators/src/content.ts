import { z } from 'zod';
import { csvToArray, optionalText, requiredText, urlSchema } from './common';

export const AUDIENCES = ['employer', 'candidate', 'all'] as const;
export type Audience = (typeof AUDIENCES)[number];

const slugSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase, hyphen-separated')
  .max(160);

export const serviceCreateSchema = z.object({
  slug: slugSchema.optional(),
  title: requiredText('Title', 160),
  shortDesc: requiredText('Short description', 300),
  longDesc: optionalText(6000),
  icon: optionalText(60),
  audience: z.enum(AUDIENCES).default('employer'),
  deliverables: csvToArray(20),
  sla: optionalText(200),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});
export const serviceUpdateSchema = serviceCreateSchema.partial();

export const industryCreateSchema = z.object({
  slug: slugSchema.optional(),
  title: requiredText('Title', 160),
  desc: requiredText('Description', 600),
  longDesc: optionalText(6000),
  icon: optionalText(60),
  jobCountLabel: optionalText(30),
  rolesHired: csvToArray(30),
  skills: csvToArray(30),
  jobCount: z.coerce.number().int().min(0).default(0),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});
export const industryUpdateSchema = industryCreateSchema.partial();

export const faqCreateSchema = z.object({
  question: requiredText('Question', 400),
  answer: requiredText('Answer', 4000),
  audience: z.enum(AUDIENCES).default('all'),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});
export const faqUpdateSchema = faqCreateSchema.partial();

export const testimonialCreateSchema = z.object({
  quote: requiredText('Quote', 1200),
  authorRole: requiredText('Author role', 160),
  company: requiredText('Company', 160),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  order: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});
export const testimonialUpdateSchema = testimonialCreateSchema.partial();

export const insightCreateSchema = z.object({
  slug: slugSchema.optional(),
  title: requiredText('Title', 200),
  tag: optionalText(60),
  excerpt: requiredText('Excerpt', 500),
  body: requiredText('Body', 20000),
  readMinutes: z.coerce.number().int().min(1).max(120).default(4),
  coverUrl: urlSchema,
  publishedAt: z.coerce.date().optional(),
  isActive: z.boolean().default(true),
});
export const insightUpdateSchema = insightCreateSchema.partial();

/** Single settings document — everything the UI must not hardcode. */
export const settingsSchema = z.object({
  sitePhone: z.string().trim().min(1, 'Phone is required'),
  whatsapp: z.string().trim().min(1, 'WhatsApp link is required'),
  email: z.string().trim().email('Enter a valid email address'),
  coverage: optionalText(200),
  addressLine: optionalText(300),
  socials: z
    .object({
      linkedin: optionalText(300),
      instagram: optionalText(300),
      facebook: optionalText(300),
      x: optionalText(300),
      youtube: optionalText(300),
    })
    .partial()
    .default({}),
  stats: z
    .object({
      activeCandidates: z.string().trim().default('8,500+'),
      rolesClosed: z.string().trim().default('320+'),
      hiringPartners: z.string().trim().default('85+'),
      cities: z.string().trim().default('18'),
      avgTimeToHire: z.string().trim().default('21 days'),
      shortlistSlaHours: z.string().trim().default('48'),
      candidateNetwork: z.string().trim().default('10,000+'),
    })
    .partial()
    .default({}),
  taglines: z
    .object({
      primary: optionalText(200),
      secondary: optionalText(200),
      motto: optionalText(200),
    })
    .partial()
    .default({}),
  caseStudy: z
    .object({
      title: optionalText(200),
      roles: z.string().trim().default('120'),
      days: z.string().trim().default('21'),
      cities: z.string().trim().default('3'),
      joiningRatio: z.string().trim().default('94%'),
      body: optionalText(2000),
    })
    .partial()
    .default({}),
});
export const settingsUpdateSchema = settingsSchema.deepPartial();

export type SettingsInput = z.infer<typeof settingsSchema>;
