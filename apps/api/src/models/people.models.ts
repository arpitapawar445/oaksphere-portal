import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export const CANDIDATE_STATUSES = ['new', 'contacted', 'shortlisted', 'placed', 'rejected'] as const;
export const ENQUIRY_STATUSES = ['new', 'contacted', 'qualified', 'closed'] as const;
export const APPLICATION_STATUSES = [
  'applied',
  'screening',
  'interview',
  'offered',
  'hired',
  'rejected',
] as const;
export const MESSAGE_STATUSES = ['new', 'read', 'replied'] as const;

export type CandidateStatus = (typeof CANDIDATE_STATUSES)[number];
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

/** Recruiter activity trail appended by admin PATCH handlers. */
export const NoteSchema = new MongooseSchema(
  {
    text: { type: String, required: true, trim: true },
    by: { type: String, trim: true, default: 'system' },
    at: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

/** Stored for every uploaded resume so files can be served / audited. */
export const ResumeRefSchema = new MongooseSchema(
  {
    url: { type: String, required: true, trim: true },
    key: { type: String, trim: true, default: '' },
    provider: { type: String, enum: ['cloudinary', 'local'], default: 'local' },
    originalName: { type: String, trim: true, default: '' },
    mime: { type: String, trim: true, default: '' },
    size: { type: Number, default: 0 },
    uploadedAt: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

/* ─────────────────────────── candidates ────────────────────────── */

export type CandidateDocument = HydratedDocument<Candidate>;

@Schema({ timestamps: true, collection: 'candidates' })
export class Candidate {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true, index: true })
  phone: string;

  @Prop({ required: true, trim: true, lowercase: true, index: true })
  email: string;

  @Prop({ required: true, trim: true, index: true })
  preferredRole: string;

  @Prop({ required: true, type: Number, min: 0, default: 0 })
  experience: number;

  @Prop({ trim: true, default: '' })
  currentCity: string;

  @Prop({ type: [String], default: [] })
  skills: string[];

  @Prop({ trim: true, default: '' })
  message: string;

  @Prop({ type: ResumeRefSchema, default: null })
  resume: {
    url: string;
    key?: string;
    provider: 'cloudinary' | 'local';
    originalName?: string;
    mime?: string;
    size?: number;
    uploadedAt?: Date;
  } | null;

  @Prop({ trim: true, default: '' })
  source: string;

  @Prop({ enum: CANDIDATE_STATUSES, default: 'new', index: true })
  status: CandidateStatus;

  @Prop({ trim: true, default: '' })
  assignedTo: string;

  @Prop({ type: [NoteSchema], default: [] })
  notes: { text: string; by: string; at: Date }[];
}

export const CandidateSchema = SchemaFactory.createForClass(Candidate);
CandidateSchema.index({ status: 1, createdAt: -1 }, { name: 'candidate_status_index' });
CandidateSchema.index({ name: 'text', skills: 'text', preferredRole: 'text' }, { name: 'candidate_text_index' });

/* ──────────────────────── employer enquiries ───────────────────── */

export type EmployerEnquiryDocument = HydratedDocument<EmployerEnquiry>;

@Schema({ timestamps: true, collection: 'employer_enquiries' })
export class EmployerEnquiry {
  @Prop({ required: true, trim: true })
  company: string;

  @Prop({ required: true, trim: true })
  contactName: string;

  @Prop({ required: true, trim: true, lowercase: true, index: true })
  email: string;

  @Prop({ required: true, trim: true, index: true })
  phone: string;

  @Prop({ required: true, trim: true })
  jobTitle: string;

  @Prop({ required: true, type: Number, min: 1, default: 1 })
  openings: number;

  @Prop({ trim: true, default: '' })
  location: string;

  @Prop({ trim: true, default: '' })
  serviceType: string;

  @Prop({ trim: true, default: '' })
  message: string;

  @Prop({ trim: true, default: '' })
  source: string;

  @Prop({ enum: ENQUIRY_STATUSES, default: 'new', index: true })
  status: EnquiryStatus;

  @Prop({ trim: true, default: '' })
  assignedTo: string;

  @Prop({ type: [NoteSchema], default: [] })
  notes: { text: string; by: string; at: Date }[];
}

export const EmployerEnquirySchema = SchemaFactory.createForClass(EmployerEnquiry);
EmployerEnquirySchema.index({ status: 1, createdAt: -1 }, { name: 'enquiry_status_index' });

/* ───────────────────────── contact messages ────────────────────── */

export type ContactMessageDocument = HydratedDocument<ContactMessage>;

@Schema({ timestamps: true, collection: 'contact_messages' })
export class ContactMessage {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true, index: true })
  phone: string;

  @Prop({ required: true, trim: true, lowercase: true, index: true })
  email: string;

  @Prop({ trim: true, default: '' })
  company: string;

  @Prop({ required: true, trim: true })
  subject: string;

  @Prop({ trim: true, default: '' })
  city: string;

  @Prop({ required: true, trim: true })
  message: string;

  @Prop({ trim: true, default: '' })
  source: string;

  @Prop({ enum: MESSAGE_STATUSES, default: 'new', index: true })
  status: MessageStatus;

  @Prop({ trim: true, default: '' })
  assignedTo: string;

  @Prop({ type: [NoteSchema], default: [] })
  notes: { text: string; by: string; at: Date }[];
}

export const ContactMessageSchema = SchemaFactory.createForClass(ContactMessage);
ContactMessageSchema.index({ status: 1, createdAt: -1 }, { name: 'message_status_index' });

/* ────────────────────────── applications ───────────────────────── */

export type ApplicationDocument = HydratedDocument<Application>;

@Schema({ timestamps: true, collection: 'applications' })
export class Application {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Job', required: true, index: true })
  jobId: Types.ObjectId;

  @Prop({ trim: true, default: '' })
  jobTitle: string;

  @Prop({ trim: true, default: '' })
  jobSlug: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true, index: true })
  phone: string;

  @Prop({ required: true, trim: true, lowercase: true, index: true })
  email: string;

  @Prop({ type: ResumeRefSchema, default: null })
  resume: {
    url: string;
    key?: string;
    provider: 'cloudinary' | 'local';
    originalName?: string;
    mime?: string;
    size?: number;
    uploadedAt?: Date;
  } | null;

  @Prop({ trim: true, default: '' })
  coverNote: string;

  @Prop({ trim: true, default: '' })
  currentCtc: string;

  @Prop({ trim: true, default: '' })
  expectedCtc: string;

  @Prop({ trim: true, default: '' })
  noticePeriod: string;

  @Prop({ enum: APPLICATION_STATUSES, default: 'applied', index: true })
  status: ApplicationStatus;

  @Prop({ trim: true, default: '' })
  assignedTo: string;

  @Prop({ type: [NoteSchema], default: [] })
  notes: { text: string; by: string; at: Date }[];
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);
// Spec §6: block duplicate applications to the same job (409 on conflict).
ApplicationSchema.index({ jobId: 1, email: 1 }, { unique: true, name: 'application_job_email_unique' });
ApplicationSchema.index({ jobId: 1, phone: 1 }, { unique: true, name: 'application_job_phone_unique' });
ApplicationSchema.index({ status: 1, createdAt: -1 }, { name: 'application_status_index' });
