import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, SortOrder } from 'mongoose';
import { Application, Candidate, ContactMessage, EmployerEnquiry } from '../../models/people.models';
import { Lead } from '../../models/lead.model';
import { Job } from '../../models/job.model';
import { Notification } from '../../models/notification.model';
import { buildRegex, paginate } from '../../common/utils';
import { JobsService } from '../catalog/jobs.service';

export interface InboxQuery {
  status?: string;
  q?: string;
  page: number;
  limit: number;
}

export interface InboxPatch {
  status?: string;
  assignedTo?: string;
  note?: string;
}

export type ResumeOwner = 'applications' | 'candidates';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Lead.name) private readonly leads: Model<Lead>,
    @InjectModel(EmployerEnquiry.name) private readonly enquiries: Model<EmployerEnquiry>,
    @InjectModel(Application.name) private readonly applications: Model<Application>,
    @InjectModel(Candidate.name) private readonly candidates: Model<Candidate>,
    @InjectModel(ContactMessage.name) private readonly messages: Model<ContactMessage>,
    @InjectModel(Job.name) private readonly jobs: Model<Job>,
    @InjectModel(Notification.name) private readonly notifications: Model<Notification>,
    private readonly jobsService: JobsService,
  ) {}

  async overview() {
    const [
      leadsByType,
      leadsByStatus,
      applicationsByStatus,
      candidatesByStatus,
      enquiryNew,
      messageNew,
      jobStatus,
      notificationsFailed,
      recentLeads,
      recentApplications,
    ] = await Promise.all([
      this.countBy(this.leads, 'type'),
      this.countBy(this.leads, 'status'),
      this.countBy(this.applications, 'status'),
      this.countBy(this.candidates, 'status'),
      this.enquiries.countDocuments({ status: 'new' }).exec(),
      this.messages.countDocuments({ status: 'new' }).exec(),
      this.countBy(this.jobs, 'status'),
      this.notifications.countDocuments({ status: { $in: ['failed'] } }).exec(),
      this.leads.find().sort({ createdAt: -1 }).limit(5).lean().exec(),
      this.applications.find().sort({ createdAt: -1 }).limit(5).lean().exec(),
    ]);

    const totals = {
      leads: sum(leadsByType),
      applications: sum(applicationsByStatus),
      candidates: sum(candidatesByStatus),
      enquiries: await this.enquiries.countDocuments().exec(),
      messages: await this.messages.countDocuments().exec(),
      jobs: sum(jobStatus),
      resumes: await this.applications.countDocuments({ resume: { $ne: null } }).exec(),
    };

    return {
      totals,
      byStatus: {
        leads: leadsByStatus,
        applications: applicationsByStatus,
        candidates: candidatesByStatus,
        jobs: jobStatus,
      },
      byType: { leads: leadsByType },
      needsAttention: {
        newLeads: leadsByStatus.new ?? 0,
        newEnquiries: enquiryNew,
        newMessages: messageNew,
        applicationsInReview: applicationsByStatus.applied ?? 0,
        failedNotifications: notificationsFailed,
      },
      recent: { leads: recentLeads, applications: recentApplications },
    };
  }

  /* ──────────────────────────── listings ──────────────────────────── */

  listLeads(query: InboxQuery & { type?: string }) {
    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    if (query.type) filter.type = query.type;
    if (query.q) {
      const term = buildRegex(query.q);
      filter.$or = [{ name: term }, { email: term }, { phone: term }, { company: term }, { summary: term }];
    }
    return this.paginateModel(this.leads, filter, query);
  }

  listEnquiries(query: InboxQuery) {
    const filter = withSearch(query, ['company', 'contactName', 'email', 'phone', 'jobTitle']);
    return this.paginateModel(this.enquiries, filter, query);
  }

  listApplications(query: InboxQuery) {
    const filter = withSearch(query, ['name', 'email', 'phone', 'jobTitle']);
    return this.paginateModel(this.applications, filter, query);
  }

  listCandidates(query: InboxQuery) {
    const filter = withSearch(query, ['name', 'email', 'phone', 'preferredRole']);
    return this.paginateModel(this.candidates, filter, query);
  }

  listMessages(query: InboxQuery) {
    const filter = withSearch(query, ['name', 'email', 'phone', 'subject', 'company']);
    return this.paginateModel(this.messages, filter, query);
  }

  /** Jobs board for admins — includes drafts and closed roles. */
  listJobs(query: InboxQuery & { status?: 'published' | 'draft' | 'closed'; q?: string }) {
    return this.jobsService.list({
      page: query.page,
      limit: query.limit,
      sort: 'newest',
      q: query.q,
      status: query.status,
      includeUnpublished: true,
    });
  }

  async listNotifications(limit = 50) {
    return this.notifications.find().sort({ createdAt: -1 }).limit(limit).lean().exec();
  }

  /* ──────────────────────────── mutations ─────────────────────────── */

  updateLead(id: string, patch: InboxPatch, actor: string) {
    return this.applyPatch(this.leads, id, patch, actor, 'Lead');
  }

  updateEnquiry(id: string, patch: InboxPatch, actor: string) {
    return this.applyPatch(this.enquiries, id, patch, actor, 'Enquiry');
  }

  updateApplication(id: string, patch: InboxPatch, actor: string) {
    return this.applyPatch(this.applications, id, patch, actor, 'Application');
  }

  updateCandidate(id: string, patch: InboxPatch, actor: string) {
    return this.applyPatch(this.candidates, id, patch, actor, 'Candidate');
  }

  updateMessage(id: string, patch: InboxPatch, actor: string) {
    return this.applyPatch(this.messages, id, patch, actor, 'Message');
  }

  /** Resume download: returns the stored URL so the controller can redirect. */
  async resumeUrl(owner: ResumeOwner, id: string): Promise<{ url: string; originalName?: string }> {
    const projection = { resume: 1, name: 1 };
    // Branched (not a union of models) so the generic signatures stay callable.
    const document =
      owner === 'applications'
        ? await this.applications.findById(id).select(projection).lean().exec()
        : await this.candidates.findById(id).select(projection).lean().exec();

    const resume = (document as unknown as { resume?: { url?: string; originalName?: string } } | null)
      ?.resume;
    if (!resume?.url) throw new NotFoundException('No resume attached to this record');
    return { url: resume.url, originalName: resume.originalName };
  }

  /* ──────────────────────────── helpers ──────────────────────────── */

  private countBy(model: Model<any>, field: string): Promise<Record<string, number>> {
    return model
      .aggregate<{ _id: string | null; count: number }>([
        { $group: { _id: `$${field}`, count: { $sum: 1 } } },
      ])
      .exec()
      .then((rows) =>
        rows.reduce<Record<string, number>>((acc, row) => {
          acc[row._id ?? 'unknown'] = row.count;
          return acc;
        }, {}),
      );
  }

  private async paginateModel(
    model: Model<any>,
    filter: Record<string, unknown>,
    query: InboxQuery,
    sort: Record<string, SortOrder> = { createdAt: -1 },
  ) {
    const { page, limit } = query;
    const [data, total] = await Promise.all([
      model
        .find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      model.countDocuments(filter).exec(),
    ]);
    return paginate(data, total, page, limit);
  }

  private async applyPatch(
    model: Model<any>,
    id: string,
    patch: InboxPatch,
    actor: string,
    label: string,
  ) {
    const set: Record<string, unknown> = {};
    if (patch.status) set.status = patch.status;
    if (patch.assignedTo !== undefined) set.assignedTo = patch.assignedTo;

    const operation: Record<string, unknown> = {};
    if (Object.keys(set).length) operation.$set = set;
    if (patch.note) {
      operation.$push = { notes: { text: patch.note, by: actor, at: new Date() } };
    }
    if (!Object.keys(operation).length) {
      throw new NotFoundException('Nothing to update — provide status, assignedTo or note');
    }

    const updated = await model.findByIdAndUpdate(id, operation, { new: true }).lean().exec();
    if (!updated) throw new NotFoundException(`${label} not found`);
    return updated;
  }
}

const withSearch = (query: InboxQuery, fields: string[]): Record<string, unknown> => {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.q) {
    const term = buildRegex(query.q);
    filter.$or = fields.map((field) => ({ [field]: term }));
  }
  return filter;
};

const sum = (counts: Record<string, number>): number =>
  Object.values(counts).reduce((total, value) => total + value, 0);
