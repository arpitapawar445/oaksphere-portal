export * from './job.model';
export * from './content.models';
export * from './people.models';
export * from './lead.model';
export * from './user.model';
export * from './setting.model';
export * from './notification.model';

import { Application, ApplicationSchema } from './people.models';
import { Candidate, CandidateSchema } from './people.models';
import { ContactMessage, ContactMessageSchema } from './people.models';
import { EmployerEnquiry, EmployerEnquirySchema } from './people.models';
import { Faq, FaqSchema } from './content.models';
import { Industry, IndustrySchema } from './content.models';
import { Insight, InsightSchema } from './content.models';
import { Job, JobSchema } from './job.model';
import { Lead, LeadSchema } from './lead.model';
import { Notification, NotificationSchema } from './notification.model';
import { Service, ServiceSchema } from './content.models';
import { Setting, SettingSchema } from './setting.model';
import { Testimonial, TestimonialSchema } from './content.models';
import { User, UserSchema } from './user.model';

/** Registered once in AppModule via MongooseModule.forFeature(ALL_MODELS). */
export const ALL_MODELS = [
  { name: Job.name, schema: JobSchema },
  { name: Service.name, schema: ServiceSchema },
  { name: Industry.name, schema: IndustrySchema },
  { name: Faq.name, schema: FaqSchema },
  { name: Testimonial.name, schema: TestimonialSchema },
  { name: Insight.name, schema: InsightSchema },
  { name: Candidate.name, schema: CandidateSchema },
  { name: EmployerEnquiry.name, schema: EmployerEnquirySchema },
  { name: ContactMessage.name, schema: ContactMessageSchema },
  { name: Application.name, schema: ApplicationSchema },
  { name: Lead.name, schema: LeadSchema },
  { name: User.name, schema: UserSchema },
  { name: Setting.name, schema: SettingSchema },
  { name: Notification.name, schema: NotificationSchema },
];

export const MODEL_NAMES = {
  job: Job.name,
  service: Service.name,
  industry: Industry.name,
  faq: Faq.name,
  testimonial: Testimonial.name,
  insight: Insight.name,
  candidate: Candidate.name,
  employerEnquiry: EmployerEnquiry.name,
  contactMessage: ContactMessage.name,
  application: Application.name,
  lead: Lead.name,
  user: User.name,
  setting: Setting.name,
  notification: Notification.name,
} as const;
