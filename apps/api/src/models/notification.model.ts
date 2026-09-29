import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export const NOTIFICATION_CHANNELS = ['email', 'whatsapp'] as const;
export const NOTIFICATION_STATUSES = ['queued', 'sent', 'failed', 'skipped'] as const;

export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];

export type NotificationDocument = HydratedDocument<Notification>;

@Schema({ timestamps: true, collection: 'notifications' })
export class Notification {
  @Prop({ required: true, enum: NOTIFICATION_CHANNELS })
  channel: NotificationChannel;

  @Prop({ required: true, trim: true })
  to: string;

  @Prop({ required: true, trim: true })
  template: string;

  @Prop({ trim: true, default: '' })
  subject: string;

  @Prop({ trim: true, default: '' })
  refType: string;

  @Prop({ type: Types.ObjectId, default: null })
  refId: Types.ObjectId | null;

  @Prop({ required: true, enum: NOTIFICATION_STATUSES, default: 'queued', index: true })
  status: NotificationStatus;

  @Prop({ trim: true, default: '' })
  error: string;

  @Prop({ type: String, default: '' })
  preview: string;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
NotificationSchema.index({ createdAt: -1 }, { name: 'notification_recent_index' });
