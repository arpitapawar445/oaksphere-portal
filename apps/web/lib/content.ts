import { apiGet, buildQuery } from './api';
import type {
  Faq,
  FilterOptions,
  Industry,
  IndustryDetail,
  Insight,
  Job,
  Paginated,
  PipelineStats,
  PublicContent,
  Service,
} from './types';

const EMPTY_PAGE: Paginated<Job> = {
  data: [],
  total: 0,
  page: 1,
  limit: 12,
  totalPages: 1,
  hasNext: false,
};

/** A type alias (not an interface) so it satisfies `Record<string, unknown>`. */
export type JobQuery = {
  q?: string;
  city?: string;
  industry?: string;
  type?: string;
  exp?: string;
  salaryMin?: string;
  sort?: string;
  page?: string;
  limit?: string;
};

export async function getJobs(query: JobQuery = {}): Promise<Paginated<Job>> {
  const page = await apiGet<Paginated<Job>>(`/jobs${buildQuery(query)}`, 30);
  return page ?? EMPTY_PAGE;
}

export async function getJob(slug: string): Promise<Job | null> {
  return apiGet<Job>(`/jobs/${slug}`, 30);
}

export async function getJobFilters(): Promise<FilterOptions> {
  const options = await apiGet<FilterOptions>('/jobs/filters', 120);
  return options ?? { cities: [], industries: [], industryCounts: [] };
}

export async function getPipelineStats(): Promise<PipelineStats | null> {
  return apiGet<PipelineStats>('/jobs/stats/pipeline', 60);
}

export async function getPublicContent(): Promise<PublicContent> {
  const content = await apiGet<PublicContent>('/content/public', 120);
  return (
    content ?? { services: [], industries: [], faqs: [], testimonials: [], insights: [] }
  );
}

export async function getServices(): Promise<Service[]> {
  return (await apiGet<Service[]>('/services', 300)) ?? [];
}

export async function getService(slug: string): Promise<Service | null> {
  return apiGet<Service>(`/services/${slug}`, 300);
}

export async function getIndustries(): Promise<Industry[]> {
  return (await apiGet<Industry[]>('/industries', 300)) ?? [];
}

export async function getIndustry(slug: string): Promise<IndustryDetail | null> {
  return apiGet<IndustryDetail>(`/industries/${slug}`, 120);
}

export async function getFaqs(audience?: 'employer' | 'candidate'): Promise<Faq[]> {
  return (await apiGet<Faq[]>(`/faqs${audience ? `?audience=${audience}` : ''}`, 300)) ?? [];
}

export async function getInsights(limit = 3): Promise<Insight[]> {
  return (await apiGet<Insight[]>(`/insights?limit=${limit}`, 300)) ?? [];
}

export async function getInsight(slug: string): Promise<Insight | null> {
  return apiGet<Insight>(`/insights/${slug}`, 300);
}

export async function getTestimonials(): Promise<PublicContent['testimonials']> {
  return (await apiGet<PublicContent['testimonials']>('/testimonials', 300)) ?? [];
}
