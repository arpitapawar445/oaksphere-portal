import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, SortOrder } from 'mongoose';
import type { Audience } from '@oak/validators';
import { slugify } from '../../common/utils';
import { Faq } from '../../models/content.models';
import { Industry } from '../../models/content.models';
import { Insight } from '../../models/content.models';
import { Service } from '../../models/content.models';
import { Testimonial } from '../../models/content.models';
import { JobListOptions, JobsService } from './jobs.service';

export const CMS_KINDS = ['services', 'industries', 'faqs', 'testimonials', 'insights'] as const;
export type CmsKind = (typeof CMS_KINDS)[number];

/** Kinds addressed by a slug in the URL; the rest are id-addressed. */
const SLUG_KINDS: CmsKind[] = ['services', 'industries', 'insights'];

const SORT_BY_KIND: Record<CmsKind, Record<string, SortOrder>> = {
  services: { order: 1, title: 1 },
  industries: { order: 1, title: 1 },
  faqs: { order: 1, _id: 1 },
  testimonials: { order: 1, _id: 1 },
  insights: { publishedAt: -1, _id: -1 },
};

export interface CmsListOptions {
  audience?: Audience;
  includeInactive?: boolean;
  limit?: number;
}

@Injectable()
export class ContentService {
  constructor(
    @InjectModel(Service.name) private readonly services: Model<Service>,
    @InjectModel(Industry.name) private readonly industries: Model<Industry>,
    @InjectModel(Faq.name) private readonly faqs: Model<Faq>,
    @InjectModel(Testimonial.name) private readonly testimonials: Model<Testimonial>,
    @InjectModel(Insight.name) private readonly insights: Model<Insight>,
    private readonly jobs: JobsService,
  ) {}

  private modelOf(kind: CmsKind): Model<Record<string, unknown>> {
    switch (kind) {
      case 'services':
        return this.services as unknown as Model<Record<string, unknown>>;
      case 'industries':
        return this.industries as unknown as Model<Record<string, unknown>>;
      case 'faqs':
        return this.faqs as unknown as Model<Record<string, unknown>>;
      case 'testimonials':
        return this.testimonials as unknown as Model<Record<string, unknown>>;
      case 'insights':
      default:
        return this.insights as unknown as Model<Record<string, unknown>>;
    }
  }

  async list(kind: CmsKind, options: CmsListOptions = {}) {
    const filter: Record<string, unknown> = {};
    if (!options.includeInactive) filter.isActive = true;
    // Only FAQs carry an audience field.
    if (kind === 'faqs' && options.audience && options.audience !== 'all') {
      filter.audience = { $in: [options.audience, 'all'] };
    }

    const query = this.modelOf(kind)
      .find(filter)
      .sort(SORT_BY_KIND[kind] as Record<string, SortOrder>);

    if (options.limit) query.limit(options.limit);
    return query.lean().exec();
  }

  async bySlug(kind: CmsKind, slug: string) {
    if (!SLUG_KINDS.includes(kind)) {
      throw new NotFoundException(`${kind} are not addressable by slug`);
    }
    const document = await this.modelOf(kind)
      .findOne({ slug: slugify(slug), isActive: true })
      .lean()
      .exec();
    if (!document) throw new NotFoundException(`No ${kind.slice(0, -1)} found for “${slug}”`);
    return document;
  }

  async findBySlugOrId(kind: CmsKind, identifier: string) {
    if (SLUG_KINDS.includes(kind)) {
      const bySlug = await this.modelOf(kind)
        .findOne({ slug: slugify(identifier) })
        .lean()
        .exec();
      if (bySlug) return bySlug;
    }
    return this.getById(kind, identifier);
  }

  /** Industry detail embeds live sample roles for that sector (spec §4). */
  async industryDetail(slug: string) {
    const industry = await this.bySlug('industries', slug);
    const listOptions: JobListOptions = {
      page: 1,
      limit: 6,
      sort: 'newest',
      industry: String(industry.title),
    };
    const jobs = await this.jobs.list(listOptions);

    return { industry, jobs: jobs.data, totalJobs: jobs.total };
  }

  async getById(kind: CmsKind, id: string) {
    const document = await this.modelOf(kind).findById(id).lean().exec();
    if (!document) throw new NotFoundException(`${kind.slice(0, -1)} not found`);
    return document;
  }

  async create(kind: CmsKind, input: Record<string, unknown>) {
    const payload: Record<string, unknown> = { ...input };
    if (SLUG_KINDS.includes(kind)) {
      payload.slug = await this.uniqueSlug(kind, String(input.slug ?? input.title ?? 'entry'));
    }
    const created = await this.modelOf(kind).create(payload);
    return created.toObject();
  }

  async update(kind: CmsKind, id: string, input: Record<string, unknown>) {
    await this.getById(kind, id);
    const payload: Record<string, unknown> = { ...input };

    if (SLUG_KINDS.includes(kind)) {
      const source = input.slug ?? input.title;
      if (source) payload.slug = await this.uniqueSlug(kind, String(source), id);
      else delete payload.slug;
    }

    const updated = await this.modelOf(kind)
      .findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException(`${kind.slice(0, -1)} not found`);
    return updated;
  }

  async remove(kind: CmsKind, id: string) {
    const deleted = await this.modelOf(kind).findByIdAndDelete(id).lean().exec();
    if (!deleted) throw new NotFoundException(`${kind.slice(0, -1)} not found`);
    return { ok: true, id };
  }

  /** Public snapshot of everything the marketing pages need in one round trip. */
  async publicContent() {
    const [services, industries, faqs, testimonials, insights] = await Promise.all([
      this.list('services'),
      this.list('industries'),
      this.list('faqs', { audience: 'all' }),
      this.list('testimonials'),
      this.list('insights', { limit: 3 }),
    ]);
    return { services, industries, faqs, testimonials, insights };
  }

  private async uniqueSlug(kind: CmsKind, source: string, excludeId?: string): Promise<string> {
    const root = slugify(source) || `entry-${Date.now()}`;
    let candidate = root;
    let attempt = 2;

    while (attempt < 60) {
      const clash = await this.modelOf(kind)
        .findOne({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })
        .select({ _id: 1 })
        .lean()
        .exec();
      if (!clash) return candidate;
      candidate = `${root}-${attempt}`;
      attempt += 1;
    }
    return `${root}-${Date.now()}`;
  }
}
