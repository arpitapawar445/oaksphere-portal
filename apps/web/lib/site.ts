import { apiGet } from './api';
import type { SiteSettings } from './types';

/**
 * Mirrors the API's default settings document. Used only as a fallback when the
 * free-tier API is cold — the live values always win.
 */
export const FALLBACK_SETTINGS: SiteSettings = {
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
      'A fast-growing services client needed 120 hires across Bengaluru, Pune and Mumbai within a ' +
      'quarter. We ran dedicated sourcing pods per city, screened 10,000+ profiles, and closed the ' +
      'requirement in 21 days with a 94% joining ratio.',
  },
};

export async function getSettings(): Promise<SiteSettings> {
  const settings = await apiGet<SiteSettings>('/settings/public');
  if (!settings) return FALLBACK_SETTINGS;
  return {
    ...FALLBACK_SETTINGS,
    ...settings,
    socials: { ...FALLBACK_SETTINGS.socials, ...settings.socials },
    stats: { ...FALLBACK_SETTINGS.stats, ...settings.stats },
    taglines: { ...FALLBACK_SETTINGS.taglines, ...settings.taglines },
    caseStudy: { ...FALLBACK_SETTINGS.caseStudy, ...settings.caseStudy },
  };
}

export const COMPANY = {
  name: 'OAKsphere',
  legalName: 'OAKsphere Connect',
  domain: 'oaksphereconnect.com',
} as const;

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/industries', label: 'Industries' },
  { href: '/jobs', label: 'Jobs' },
  { href: '/employers', label: 'Employers' },
  { href: '/candidates', label: 'Candidates' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

/** Cities listed in the footer — each links through to the contact form. */
export const FOOTER_CITIES = [
  'Bengaluru',
  'Pune',
  'Mumbai',
  'Delhi NCR',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Indore',
  'Coimbatore',
  'Kochi',
] as const;

/** Client logos from the original site's marquee (§4.4). */
export const CLIENT_LOGOS = [
  'HDFC',
  'ICICI',
  'TCS',
  'Infosys',
  'Reliance',
  'Flipkart',
  'Amazon',
  'Swiggy',
  'Zomato',
  'Paytm',
  'PhonePe',
  'Razorpay',
] as const;

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement',
    body: 'A 20-minute intake call calibrates the role, salary band and must-have skills.',
  },
  {
    step: '02',
    title: 'Sourcing',
    body: 'We activate a 10,000+ candidate network plus referral and database channels.',
  },
  {
    step: '03',
    title: 'Screening',
    body: 'Structured screening on skills, salary fit, notice period and stability.',
  },
  {
    step: '04',
    title: 'Interviews',
    body: 'We schedule, brief and debrief every panel so feedback never stalls the loop.',
  },
  {
    step: '05',
    title: 'Offer & joining',
    body: 'Negotiation support and follow-through until the candidate is on your payroll.',
  },
] as const;

export const USP_LIST = [
  {
    icon: 'clock',
    title: '21-day time to hire',
    body: 'Average close across live mandates, from intake to joining.',
  },
  {
    icon: 'shield-check',
    title: '100% verified profiles',
    body: 'Document, reference and (on request) formal background verification.',
  },
  {
    icon: 'layers',
    title: '50+ sectors covered',
    body: 'IT, BPO, BFSI, healthcare, logistics, retail, manufacturing and more.',
  },
  {
    icon: 'message-circle',
    title: 'WhatsApp-first',
    body: 'Faster candidate responses with a logged audit trail on every conversation.',
  },
  {
    icon: 'map-pin',
    title: '25+ cities',
    body: 'Pan-India delivery with dedicated sourcing pods per city.',
  },
  {
    icon: 'bar-chart',
    title: 'Transparent reporting',
    body: 'Daily ramp trackers, funnel dashboards and interview feedback summaries.',
  },
] as const;

export const EMPLOYER_CHECKLIST = [
  'A calibrated job description with salary band and notice-period expectations',
  'Interview panel names and availability windows',
  'One decision maker per role to avoid approval loops',
  'A clear offer approval path and target joining date',
] as const;

export const CANDIDATE_HELPERS = [
  {
    icon: 'upload',
    title: 'Upload your resume',
    body: 'One profile, many roles. We match you as soon as a fit opens up.',
    href: '/candidates#submit',
    cta: 'Submit profile',
  },
  {
    icon: 'search',
    title: 'Search live jobs',
    body: 'Filter by city, industry, experience and salary band.',
    href: '/jobs',
    cta: 'Browse jobs',
  },
  {
    icon: 'message-circle',
    title: 'WhatsApp job updates',
    body: 'Get shortlisted roles on WhatsApp the moment they open.',
    href: 'whatsapp',
    cta: 'Join the list',
  },
  {
    icon: 'life-buoy',
    title: 'Career support',
    body: 'Free resume, interview and salary-negotiation guidance. No candidate fees, ever.',
    href: '/contact',
    cta: 'Talk to us',
  },
] as const;

export const CITY_OPTIONS = [
  'Bengaluru',
  'Pune',
  'Mumbai',
  'Delhi NCR',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Indore',
  'Coimbatore',
  'Kochi',
  'Noida',
  'Gurugram',
  'Nagpur',
  'Chandigarh',
] as const;
