import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export const LEAD_TYPES = ['employer', 'candidate', 'modal', 'early-access'] as const;
export const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'closed', 'spam'] as const;

export type LeadType = (typeof LEAD_TYPES)[number];
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LeadNoteSchema = new MongooseSchema(
  {
    text: { type: String, required: true, trim: true },
    by: { type: String, trim: true, default: 'system' },
    at: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

export type LeadDocument = HydratedDocument<Lead>;

@Schema({ timestamps: true, collection: 'leads' })
export class Lead {
  @Prop({ required: true, enum: LEAD_TYPES, index: true })
  type: LeadType;

  /** Full validated payload — shape differs per lead type. */
  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  payload: Record<string, unknown>;

  @Prop({ trim: true, default: 'website' })
  source: string;

  @Prop({ enum: LEAD_STATUSES, default: 'new', index: true })
  status: LeadStatus;

  // Denormalised for admin search / list views.
  @Prop({ trim: true, default: '' })
  name: string;

  @Prop({ trim: true, default: '', index: true })
  phone: string;

  @Prop({ trim: true, default: '', lowercase: true, index: true })
  email: string;

  @Prop({ trim: true, default: '' })
  company: string;

  @Prop({ trim: true, default: '' })
  summary: string;

  @Prop({ trim: true, default: '' })
  assignedTo: string;

  @Prop({ type: [LeadNoteSchema], default: [] })
  notes: { text: string; by: string; at: Date }[];
}

export const LeadSchema = SchemaFactory.createForClass(Lead);
LeadSchema.index({ type: 1, status: 1, createdAt: -1 }, { name: 'lead_type_status_index' });
