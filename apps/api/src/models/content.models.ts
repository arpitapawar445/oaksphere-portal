import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const AUDIENCES = ['employer', 'candidate', 'all'] as const;
export type Audience = (typeof AUDIENCES)[number];

/* ─────────────────────────── services ─────────────────────────── */

export type ServiceDocument = HydratedDocument<Service>;

@Schema({ timestamps: true, collection: 'services' })
export class Service {
  @Prop({ required: true, unique: true, index: true, trim: true, lowercase: true })
  slug: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  shortDesc: string;

  @Prop({ trim: true, default: '' })
  longDesc: string;

  @Prop({ trim: true, default: '' })
  icon: string;

  @Prop({ enum: AUDIENCES, default: 'employer' })
  audience: Audience;

  @Prop({ type: [String], default: [] })
  deliverables: string[];

  @Prop({ trim: true, default: '' })
  sla: string;

  @Prop({ type: Number, default: 0, index: true })
  order: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const ServiceSchema = SchemaFactory.createForClass(Service);
ServiceSchema.index({ isActive: 1, order: 1 }, { name: 'service_list_index' });

/* ────────────────────────── industries ────────────────────────── */

export type IndustryDocument = HydratedDocument<Industry>;

@Schema({ timestamps: true, collection: 'industries' })
export class Industry {
  @Prop({ required: true, unique: true, index: true, trim: true, lowercase: true })
  slug: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  desc: string;

  @Prop({ trim: true, default: '' })
  longDesc: string;

  @Prop({ trim: true, default: '' })
  icon: string;

  @Prop({ trim: true, default: '' })
  jobCountLabel: string;

  @Prop({ type: [String], default: [] })
  rolesHired: string[];

  @Prop({ type: [String], default: [] })
  skills: string[];

  @Prop({ type: Number, default: 0 })
  jobCount: number;

  @Prop({ type: Number, default: 0, index: true })
  order: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const IndustrySchema = SchemaFactory.createForClass(Industry);
IndustrySchema.index({ isActive: 1, order: 1 }, { name: 'industry_list_index' });

/* ───────────────────────────── faqs ───────────────────────────── */

export type FaqDocument = HydratedDocument<Faq>;

@Schema({ timestamps: true, collection: 'faqs' })
export class Faq {
  @Prop({ required: true, trim: true })
  question: string;

  @Prop({ required: true, trim: true })
  answer: string;

  @Prop({ enum: AUDIENCES, default: 'all', index: true })
  audience: Audience;

  @Prop({ type: Number, default: 0, index: true })
  order: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const FaqSchema = SchemaFactory.createForClass(Faq);
FaqSchema.index({ isActive: 1, audience: 1, order: 1 }, { name: 'faq_list_index' });

/* ────────────────────────── testimonials ──────────────────────── */

export type TestimonialDocument = HydratedDocument<Testimonial>;

@Schema({ timestamps: true, collection: 'testimonials' })
export class Testimonial {
  @Prop({ required: true, trim: true })
  quote: string;

  @Prop({ required: true, trim: true })
  authorRole: string;

  @Prop({ required: true, trim: true })
  company: string;

  @Prop({ type: Number, min: 1, max: 5, default: 5 })
  rating: number;

  @Prop({ type: Number, default: 0, index: true })
  order: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const TestimonialSchema = SchemaFactory.createForClass(Testimonial);

/* ─────────────────────────── insights ─────────────────────────── */

export type InsightDocument = HydratedDocument<Insight>;

@Schema({ timestamps: true, collection: 'insights' })
export class Insight {
  @Prop({ required: true, unique: true, index: true, trim: true, lowercase: true })
  slug: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true, default: '' })
  tag: string;

  @Prop({ required: true, trim: true })
  excerpt: string;

  @Prop({ required: true, trim: true })
  body: string;

  @Prop({ type: Number, default: 4 })
  readMinutes: number;

  @Prop({ trim: true, default: '' })
  coverUrl: string;

  @Prop({ type: Date, default: () => new Date(), index: true })
  publishedAt: Date;

  @Prop({ default: true })
  isActive: boolean;
}

export const InsightSchema = SchemaFactory.createForClass(Insight);
InsightSchema.index({ isActive: 1, publishedAt: -1 }, { name: 'insight_list_index' });
