import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SettingDocument = HydratedDocument<Setting>;

/** Shape returned to the public site so nothing is hardcoded in the UI. */
export interface PublicSettings {
  sitePhone: string;
  whatsapp: string;
  email: string;
  coverage: string;
  addressLine: string;
  socials: Record<string, string>;
  stats: Record<string, string>;
  taglines: Record<string, string>;
  caseStudy: Record<string, string>;
}

@Schema({ timestamps: true, collection: 'settings' })
export class Setting {
  @Prop({ required: true, unique: true, default: 'site' })
  key: string;

  @Prop({ trim: true, default: '+91 98605 00768' })
  sitePhone: string;

  @Prop({ trim: true, default: 'https://wa.me/919860500768' })
  whatsapp: string;

  @Prop({ trim: true, lowercase: true, default: 'contact@oaksphereconnect.com' })
  email: string;

  @Prop({ trim: true, default: 'India · Pan-India Hiring Network · 25+ cities' })
  coverage: string;

  @Prop({ trim: true, default: '' })
  addressLine: string;

  @Prop({ type: Object, default: {} })
  socials: Record<string, string>;

  @Prop({ type: Object, default: {} })
  stats: Record<string, string>;

  @Prop({ type: Object, default: {} })
  taglines: Record<string, string>;

  @Prop({ type: Object, default: {} })
  caseStudy: Record<string, string>;
}

export const SettingSchema = SchemaFactory.createForClass(Setting);

/** Guaranteed defaults so the API never returns holes to the UI. */
export const DEFAULT_PUBLIC_SETTINGS: PublicSettings = {
  sitePhone: '+91 98605 00768',
  whatsapp: 'https://wa.me/919860500768',
  email: 'contact@oaksphereconnect.com',
  coverage: 'India · Pan-India Hiring Network · 25+ cities',
  addressLine: '',
  socials: {
    linkedin: 'https://www.linkedin.com/company/126744073',
    instagram: 'https://www.instagram.com/oaksphere.in',
    facebook: 'https://www.facebook.com/oaksphere.in',
    x: 'https://x.com/oakspherein',
    youtube: 'https://www.youtube.com/@oaksphere',
  },
  stats: {
    activeCandidates: '8,500+',
    rolesClosed: '320+',
    hiringPartners: '85+',
    cities: '18',
    avgTimeToHire: '21 days',
    shortlistSlaHours: '48',
    candidateNetwork: '10,000+',
  },
  taglines: {
    primary: 'Connecting talent. Building teams. Powering growth.',
    secondary: "India's Trusted Recruitment Partner for Fast-Growing Companies",
    motto: 'Strength of an OAK. Reach of a sphere.',
  },
  caseStudy: {
    title: 'Scaling a 3-city hiring drive in under a month',
    roles: '120',
    days: '21',
    cities: '3',
    joiningRatio: '94%',
    body:
      'A fast-growing services client needed 120 hires across Bengaluru, Pune and Mumbai within a quarter. ' +
      'We ran dedicated sourcing pods per city, screened 10,000+ profiles from our network, and closed the ' +
      'requirement in 21 days with a 94% joining ratio.',
  },
};
