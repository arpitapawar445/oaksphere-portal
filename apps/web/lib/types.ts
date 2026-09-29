export interface Job {
  _id: string;
  title: string;
  slug: string;
  companyType: string;
  clientName: string;
  city: string;
  state: string;
  industry: string;
  employmentType: string;
  experienceMin: number;
  experienceMax: number;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency: string;
  salaryPeriod: 'month' | 'year';
  description: string;
  responsibilities: string[];
  skills: string[];
  perks: string[];
  openings: number;
  status: 'published' | 'draft' | 'closed';
  isUrgent: boolean;
  applicationCount: number;
  viewCount: number;
  postedAt: string;
  closedAt: string | null;
}

export interface Service {
  _id: string;
  slug: string;
  title: string;
  shortDesc: string;
  longDesc: string;
  icon: string;
  audience: 'employer' | 'candidate' | 'all';
  deliverables: string[];
  sla: string;
  order: number;
  isActive: boolean;
}

export interface Industry {
  _id: string;
  slug: string;
  title: string;
  desc: string;
  longDesc: string;
  icon: string;
  jobCountLabel: string;
  rolesHired: string[];
  skills: string[];
  jobCount: number;
  order: number;
  isActive: boolean;
}

export interface Faq {
  _id: string;
  question: string;
  answer: string;
  audience: 'employer' | 'candidate' | 'all';
  order: number;
  isActive: boolean;
}

export interface Testimonial {
  _id: string;
  quote: string;
  authorRole: string;
  company: string;
  rating: number;
  order: number;
}

export interface Insight {
  _id: string;
  slug: string;
  title: string;
  tag: string;
  excerpt: string;
  body: string;
  readMinutes: number;
  coverUrl: string;
  publishedAt: string;
}

export interface SiteSettings {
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

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
}

export interface FilterOptions {
  cities: string[];
  industries: string[];
  industryCounts: { industry: string; count: number }[];
}

export interface PipelineStats {
  published: number;
  draft: number;
  closed: number;
  openPositions: number;
  addedThisWeek: number;
}

export interface PublicContent {
  services: Service[];
  industries: Industry[];
  faqs: Faq[];
  testimonials: Testimonial[];
  insights: Insight[];
}

export interface IndustryDetail {
  industry: Industry;
  jobs: Job[];
  totalJobs: number;
}

export type ApiError = { path: string; message: string };

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'recruiter' | 'viewer';
  name: string;
}

/* ─────────────────── admin rows (lean documents) ─────────────────── */

export interface NoteRow {
  text: string;
  by: string;
  at: string;
}

export interface ResumeRef {
  url: string;
  provider: 'cloudinary' | 'local';
  originalName?: string;
  size?: number;
}

export interface ApplicationRow {
  _id: string;
  jobTitle: string;
  jobSlug: string;
  name: string;
  phone: string;
  email: string;
  status: string;
  coverNote: string;
  expectedCtc: string;
  noticePeriod: string;
  resume: ResumeRef | null;
  notes: NoteRow[];
  createdAt: string;
}

export interface CandidateRow {
  _id: string;
  name: string;
  phone: string;
  email: string;
  preferredRole: string;
  experience: number;
  currentCity: string;
  skills: string[];
  status: string;
  resume: ResumeRef | null;
  notes: NoteRow[];
  createdAt: string;
}

export interface LeadRow {
  _id: string;
  type: string;
  status: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  summary: string;
  payload: Record<string, unknown>;
  notes: NoteRow[];
  createdAt: string;
}

export interface EnquiryRow {
  _id: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  jobTitle: string;
  openings: number;
  location: string;
  serviceType: string;
  message: string;
  status: string;
  notes: NoteRow[];
  createdAt: string;
}

export interface MessageRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  city: string;
  message: string;
  status: string;
  notes: NoteRow[];
  createdAt: string;
}

export interface TeamMemberRow {
  _id: string;
  email: string;
  name: string;
  role: 'admin' | 'recruiter' | 'viewer';
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface NotificationRow {
  _id: string;
  channel: string;
  to: string;
  template: string;
  subject: string;
  status: string;
  error: string;
  createdAt: string;
}

export interface AdminOverview {
  totals: {
    leads: number;
    applications: number;
    candidates: number;
    enquiries: number;
    messages: number;
    jobs: number;
    resumes: number;
  };
  byStatus: {
    leads: Record<string, number>;
    applications: Record<string, number>;
    candidates: Record<string, number>;
    jobs: Record<string, number>;
  };
  byType: { leads: Record<string, number> };
  needsAttention: {
    newLeads: number;
    newEnquiries: number;
    newMessages: number;
    applicationsInReview: number;
    failedNotifications: number;
  };
  recent: { leads: LeadRow[]; applications: ApplicationRow[] };
}
