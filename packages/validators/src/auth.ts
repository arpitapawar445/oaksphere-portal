import { z } from 'zod';
import { emailSchema } from './common';

export const ROLES = ['admin', 'recruiter', 'viewer'] as const;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const userCreateSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  name: z.string().trim().min(2).max(80),
  role: z.enum(ROLES).default('recruiter'),
  isActive: z.boolean().default(true),
});

export const userUpdateSchema = z.object({
  password: z.string().min(8).max(128).optional(),
  name: z.string().trim().min(2).max(80).optional(),
  role: z.enum(ROLES).optional(),
  isActive: z.boolean().optional(),
});

export type Role = (typeof ROLES)[number];
export type LoginInput = z.infer<typeof loginSchema>;
export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
