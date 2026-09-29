import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const ROLES = ['admin', 'recruiter', 'viewer'] as const;
export type Role = (typeof ROLES)[number];

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, unique: true, index: true, trim: true, lowercase: true })
  email: string;

  /** bcrypt hash, cost 12 — never selected by default. */
  @Prop({ required: true, select: false })
  passwordHash: string;

  @Prop({ required: true, trim: true, default: 'Team member' })
  name: string;

  @Prop({ required: true, enum: ROLES, default: 'recruiter' })
  role: Role;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Date, default: null })
  lastLoginAt: Date | null;
}

export const UserSchema = SchemaFactory.createForClass(User);
