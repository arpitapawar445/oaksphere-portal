import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import type { JobCreateInput, JobListQuery, JobUpdateInput } from '@oak/validators';
import { Job, JobDocument, JobStatus } from '../../models/job.model';
import { buildRegex, isDuplicateKeyError, paginate, slugify } from '../../common/utils';

export interface JobListOptions extends JobListQuery {
  /** Admin listings may see drafts and closed roles. */
  includeUnpublished?: boolean;
}

@Injectable()
export class JobsService {
  /** Cached once per process: does the text index actually exist yet? */
  private textIndexAvailable: boolean | null = null;

  constructor(@InjectModel(Job.name) private readonly jobs: Model<Job>) {}

  async list(options: JobListOptions) {
    const filter = await this.buildFilter(options);
    const { page, limit, sort } = options;

    const query = this.jobs
      .find(filter)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    if (sort === 'relevance' && filter.$text) {
      query.select({ score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' } });
    } else {
      query.sort(this.resolveSort(sort));
    }

    const [data, total] = await Promise.all([
      query.exec(),
      this.jobs.countDocuments(filter).exec(),
    ]);

    return paginate(data, total, page, limit);
  }

  async findPublishedBySlug(slug: string) {
    const job = await this.jobs
      .findOneAndUpdate(
        { slug: slug.toLowerCase(), status: 'published' },
        { $inc: { viewCount: 1 } },
        { new: true },
      )
      .lean()
      .exec();

    if (!job) throw new NotFoundException('This job is no longer accepting applications');
    return job;
  }

  async findById(id: string): Promise<JobDocument> {
    const job = await this.jobs.findById(id).exec();
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  /** Used to reject applications for closed/draft roles with a 400. */
  async findPublishedById(id: string): Promise<JobDocument> {
    const job = await this.jobs.findById(id).exec();
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  async create(input: JobCreateInput, createdBy = 'admin') {
    const slug = await this.uniqueSlug(input.slug ?? slugify(input.title), null);
    const payload = {
      ...input,
      slug,
      createdBy,
      postedAt: input.postedAt ?? new Date(),
      applicationCount: 0,
      viewCount: 0,
      closedAt: input.status === 'closed' ? new Date() : null,
    };

    try {
      const job = await this.jobs.create(payload);
      return job.toObject();
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('A job with this slug already exists');
      }
      throw error;
    }
  }

  async update(id: string, input: JobUpdateInput) {
    const job = await this.findById(id);
    const { slug, ...rest } = input;

    Object.assign(job, rest);
    if (slug) job.slug = await this.uniqueSlug(slug, id);
    if (input.status === 'closed' && !job.closedAt) job.closedAt = new Date();
    if (input.status && input.status !== 'closed') job.closedAt = null;

    try {
      await job.save();
      return job.toObject();
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('A job with this slug already exists');
      }
      throw error;
    }
  }

  /** Spec §6: DELETE closes the role rather than destroying applicant history. */
  async softDelete(id: string) {
    const job = await this.findById(id);
    job.status = 'closed';
    job.closedAt = new Date();
    await job.save();
    return { ok: true, id, status: job.status };
  }

  async incrementApplicationCount(jobId: string): Promise<void> {
    await this.jobs.updateOne({ _id: jobId }, { $inc: { applicationCount: 1 } }).exec();
  }

  /** Powers the /jobs filter bar so dropdowns never drift from the data. */
  async filterOptions() {
    const [cities, industries, counts] = await Promise.all([
      this.jobs.distinct('city', { status: 'published' }).exec(),
      this.jobs.distinct('industry', { status: 'published' }).exec(),
      this.jobs
        .aggregate<{ _id: string; count: number }>([
          { $match: { status: 'published' } },
          { $group: { _id: '$industry', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ])
        .exec(),
    ]);

    return {
      cities: (cities as string[]).sort(),
      industries: (industries as string[]).sort(),
      industryCounts: counts.map((row) => ({ industry: row._id, count: row.count })),
    };
  }

  /** Published-role counts used by /stats/pipeline and industry tiles. */
  async pipelineStats() {
    const [byStatus, openings, lastSevenDays] = await Promise.all([
      this.jobs.aggregate<{ _id: JobStatus; count: number }>([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]).exec(),
      this.jobs
        .aggregate<{ _id: null; total: number }>([
          { $match: { status: 'published' } },
          { $group: { _id: null, total: { $sum: '$openings' } } },
        ])
        .exec(),
      this.jobs.countDocuments({
        status: 'published',
        postedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }).exec(),
    ]);

    const statusCounts = byStatus.reduce<Record<string, number>>((acc, row) => {
      acc[row._id] = row.count;
      return acc;
    }, {});

    return {
      published: statusCounts.published ?? 0,
      draft: statusCounts.draft ?? 0,
      closed: statusCounts.closed ?? 0,
      openPositions: openings[0]?.total ?? 0,
      addedThisWeek: lastSevenDays,
    };
  }

  private async buildFilter(options: JobListOptions): Promise<FilterQuery<Job>> {
    const filter: FilterQuery<Job> = {};

    if (options.includeUnpublished) {
      if (options.status) filter.status = options.status;
    } else {
      filter.status = 'published';
    }

    if (options.city) filter.city = buildRegex(options.city);
    if (options.industry) filter.industry = buildRegex(options.industry);
    if (options.type) filter.employmentType = options.type;

    if (typeof options.exp === 'number') {
      filter.experienceMin = { $lte: options.exp };
      filter.experienceMax = { $gte: options.exp };
    }
    if (typeof options.salaryMin === 'number' && options.salaryMin > 0) {
      filter.salaryMax = { $gte: options.salaryMin };
    }

    if (options.q) {
      if (await this.hasTextIndex()) {
        filter.$text = { $search: options.q };
      } else {
        const term = buildRegex(options.q);
        filter.$or = [
          { title: term },
          { description: term },
          { skills: term },
          { city: term },
          { industry: term },
        ];
      }
    }

    return filter;
  }

  private resolveSort(sort: JobListQuery['sort']): Record<string, 1 | -1> {
    switch (sort) {
      case 'oldest':
        return { postedAt: 1, _id: 1 };
      case 'salary_desc':
        return { salaryMax: -1, postedAt: -1 };
      case 'salary_asc':
        return { salaryMin: 1, postedAt: -1 };
      case 'newest':
      case 'relevance':
      default:
        return { isUrgent: -1, postedAt: -1, _id: -1 };
    }
  }

  /** The text index is created asynchronously by Mongoose on first boot. */
  private async hasTextIndex(): Promise<boolean> {
    if (this.textIndexAvailable !== null) return this.textIndexAvailable;
    try {
      const indexes = await this.jobs.collection.indexes();
      this.textIndexAvailable = indexes.some((index) =>
        Object.values(index.key ?? {}).includes('text' as never),
      );
    } catch {
      this.textIndexAvailable = false;
    }
    return this.textIndexAvailable;
  }

  private async uniqueSlug(base: string, excludeId: string | null): Promise<string> {
    const root = slugify(base) || `role-${Date.now()}`;
    let candidate = root;
    let attempt = 2;

    // Bounded loop — appending numbers always terminates for realistic titles.
    while (attempt < 60) {
      const existing = await this.jobs
        .findOne({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })
        .select({ _id: 1 })
        .lean()
        .exec();
      if (!existing) return candidate;
      candidate = `${root}-${attempt}`;
      attempt += 1;
    }
    return `${root}-${Date.now()}`;
  }
}
