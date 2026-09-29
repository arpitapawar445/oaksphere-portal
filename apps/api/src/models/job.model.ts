import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote', 'gig'] as const;
export const JOB_STATUSES = ['published', 'draft', 'closed'] as const;
export const SALARY_PERIODS = ['month', 'year'] as const;

export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export type JobStatus = (typeof JOB_STATUSES)[number];

export type JobDocument = HydratedDocument<Job>;

@Schema({ timestamps: true, collection: 'jobs' })
export class Job {
  @Prop({ required: true, trim: true, maxlength: 160 })
  title: string;

  @Prop({ required: true, unique: true, index: true, trim: true, lowercase: true })
  slug: string;

  @Prop({ trim: true, default: '' })
  companyType: string;

  @Prop({ trim: true, default: '' })
  clientName: string;

  @Prop({ required: true, trim: true, index: true })
  city: string;

  @Prop({ trim: true, default: '' })
  state: string;

  @Prop({ required: true, trim: true, index: true })
  industry: string;

  @Prop({ required: true, enum: EMPLOYMENT_TYPES, default: 'full-time' })
  employmentType: EmploymentType;

  @Prop({ required: true, type: Number, min: 0 })
  experienceMin: number;

  @Prop({ required: true, type: Number, min: 0 })
  experienceMax: number;

  @Prop({ required: true, type: Number, min: 0 })
  salaryMin: number;

  @Prop({ required: true, type: Number, min: 0 })
  salaryMax: number;

  @Prop({ default: 'INR' })
  salaryCurrency: string;

  @Prop({ enum: SALARY_PERIODS, default: 'year' })
  salaryPeriod: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: [String], default: [] })
  responsibilities: string[];

  @Prop({ type: [String], default: [], index: true })
  skills: string[];

  @Prop({ type: [String], default: [] })
  perks: string[];

  @Prop({ required: true, type: Number, min: 1, default: 1 })
  openings: number;

  @Prop({ required: true, enum: JOB_STATUSES, default: 'draft', index: true })
  status: JobStatus;

  @Prop({ default: false })
  isUrgent: boolean;

  @Prop({ type: Number, default: 0 })
  applicationCount: number;

  @Prop({ type: Number, default: 0 })
  viewCount: number;

  @Prop({ type: Date, default: () => new Date(), index: true })
  postedAt: Date;

  @Prop({ type: Date, default: null })
  closedAt: Date | null;

  @Prop({ trim: true, default: '' })
  createdBy: string;
}

export const JobSchema = SchemaFactory.createForClass(Job);

// Free-text search across title/description/skills (spec §6: Mongo text index).
JobSchema.index(
  { title: 'text', description: 'text', skills: 'text', city: 'text', industry: 'text' },
  {
    name: 'job_text_index',
    weights: { title: 10, skills: 6, city: 3, industry: 3, description: 1 },
  },
);

// Primary filter path used by /jobs.
JobSchema.index({ status: 1, city: 1, industry: 1, postedAt: -1 }, { name: 'job_filter_index' });
JobSchema.index({ status: 1, salaryMax: -1 }, { name: 'job_salary_index' });
