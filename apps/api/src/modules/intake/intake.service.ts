import { BadRequestException, ConflictException, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type {
  CandidateApplicationInput,
  ContactMessageInput,
  EmployerEnquiryInput,
  JobApplicationInput,
  LeadInput,
} from '@oak/validators';
import {
  Application,
  Candidate,
  ContactMessage,
  EmployerEnquiry,
} from '../../models/people.models';
import { Lead, LeadType } from '../../models/lead.model';
import { assertValidResume, isDuplicateKeyError } from '../../common/utils';
import { NotificationsService } from '../notifications/notifications.service';
import { UploadsService, StoredFile } from '../uploads/uploads.service';
import { JobsService } from '../catalog/jobs.service';

export interface CreatedRecord {
  ok: true;
  id: string;
  reference: string;
  duplicate?: boolean;
  resumeUrl?: string;
}

@Injectable()
export class IntakeService {
  private readonly logger = new Logger(IntakeService.name);

  constructor(
    @InjectModel(Lead.name) private readonly leads: Model<Lead>,
    @InjectModel(EmployerEnquiry.name) private readonly enquiries: Model<EmployerEnquiry>,
    @InjectModel(Candidate.name) private readonly candidates: Model<Candidate>,
    @InjectModel(ContactMessage.name) private readonly messages: Model<ContactMessage>,
    @InjectModel(Application.name) private readonly applications: Model<Application>,
    private readonly uploads: UploadsService,
    private readonly notifications: NotificationsService,
    private readonly jobs: JobsService,
  ) {}

  /* ────────────────────────────── leads ────────────────────────────── */

  async createLead(input: LeadInput, source?: string): Promise<CreatedRecord> {
    const { type, ...rest } = input;
    const payload = rest as Record<string, unknown>;

    const lead = await this.leads.create({
      type,
      payload,
      source: source ?? (payload.source as string) ?? 'website',
      status: 'new',
      ...this.leadFields(type, payload),
    });

    const id = lead._id.toString();
    const summary = String(lead.summary ?? type);

    void this.notifications
      .notifyAdmin({
        refType: 'lead',
        refId: id,
        heading: `${type} lead — ${summary}`,
        lines: this.describePayload(payload),
      })
      .catch((error) => this.logger.warn(`Admin alert failed: ${error.message}`));

    if (lead.email) {
      void this.notifications
        .acknowledge({
          to: lead.email,
          name: lead.name || 'there',
          kind: type === 'candidate' ? 'candidate' : type === 'employer' ? 'employer' : 'general',
          refType: 'lead',
          refId: id,
        })
        .catch((error) => this.logger.warn(`Acknowledgement failed: ${error.message}`));
    }

    return { ok: true, id, reference: `LEAD-${id.slice(-6).toUpperCase()}` };
  }

  /* ──────────────────────── employer enquiries ──────────────────────── */

  async createEmployerEnquiry(
    input: EmployerEnquiryInput,
    source?: string,
  ): Promise<CreatedRecord> {
    const { hp, ...data } = input;
    void hp;

    const enquiry = await this.enquiries.create({
      ...data,
      source: source ?? data.source ?? 'employers-page',
      status: 'new',
    });

    const id = enquiry._id.toString();
    void this.notifications
      .notifyAdmin({
        refType: 'employer-enquiry',
        refId: id,
        heading: `${data.company} — ${data.jobTitle} (${data.openings} openings)`,
        lines: [
          `Contact: ${data.contactName}`,
          `Phone: ${data.phone}`,
          `Email: ${data.email}`,
          data.location ? `Location: ${data.location}` : '',
          data.serviceType ? `Service: ${data.serviceType}` : '',
          data.message ? `Brief: ${data.message}` : '',
        ],
      })
      .catch((error) => this.logger.warn(`Admin alert failed: ${error.message}`));

    void this.notifications
      .acknowledge({
        to: data.email,
        name: data.contactName,
        kind: 'employer',
        refType: 'employer-enquiry',
        refId: id,
      })
      .catch((error) => this.logger.warn(`Acknowledgement failed: ${error.message}`));

    return { ok: true, id, reference: `EMP-${id.slice(-6).toUpperCase()}` };
  }

  /* ─────────────────────── candidate applications ───────────────────── */

  async createCandidateApplication(
    input: CandidateApplicationInput,
    file?: Express.Multer.File,
    source?: string,
  ): Promise<CreatedRecord> {
    const { hp, ...data } = input;
    void hp;

    const resume = await this.storeResume(file, true);

    // The form says fullName; the CRM record (and every admin screen) uses `name`.
    const record = {
      name: data.fullName,
      phone: data.phone,
      email: data.email,
      preferredRole: data.preferredRole,
      experience: data.experience,
      currentCity: data.currentCity ?? '',
      message: data.message ?? '',
      skills: data.skills ? data.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
    };

    // Same person re-uploading keeps one CRM record instead of creating noise.
    const existing = await this.candidates.findOne({ email: data.email }).exec();
    if (existing) {
      existing.set({
        ...record,
        phone: data.phone,
        skills: record.skills.length ? record.skills : existing.skills,
        ...(resume ? { resume } : {}),
        status: existing.status === 'rejected' ? 'new' : existing.status,
      });
      await existing.save();
      return {
        ok: true,
        id: existing._id.toString(),
        reference: `CAN-${existing._id.toString().slice(-6).toUpperCase()}`,
        duplicate: true,
        ...(resume ? { resumeUrl: resume.url } : {}),
      };
    }

    const candidate = await this.candidates.create({
      ...record,
      resume: resume ?? null,
      source: source ?? data.source ?? 'candidates-page',
      status: 'new',
    });

    const id = candidate._id.toString();
    void this.notifications
      .notifyAdmin({
        refType: 'candidate',
        refId: id,
        heading: `${data.fullName} — ${data.preferredRole}`,
        lines: [
          `Phone: ${data.phone}`,
          `Email: ${data.email}`,
          `Experience: ${data.experience} years`,
          data.currentCity ? `City: ${data.currentCity}` : '',
          data.skills ? `Skills: ${data.skills}` : '',
          resume ? `Resume: ${resume.url}` : 'Resume: not attached',
          data.message ? `Notes: ${data.message}` : '',
        ],
      })
      .catch((error) => this.logger.warn(`Admin alert failed: ${error.message}`));

    void this.notifications
      .acknowledge({
        to: data.email,
        name: data.fullName,
        kind: 'candidate',
        refType: 'candidate',
        refId: id,
      })
      .catch((error) => this.logger.warn(`Acknowledgement failed: ${error.message}`));

    return {
      ok: true,
      id,
      reference: `CAN-${id.slice(-6).toUpperCase()}`,
      ...(resume ? { resumeUrl: resume.url } : {}),
    };
  }

  /* ────────────────────────── contact messages ─────────────────────── */

  async createContactMessage(input: ContactMessageInput, source?: string): Promise<CreatedRecord> {
    const { hp, ...data } = input;
    void hp;

    const message = await this.messages.create({
      ...data,
      source: source ?? data.source ?? 'contact-page',
      status: 'new',
    });

    const id = message._id.toString();
    void this.notifications
      .notifyAdmin({
        refType: 'contact-message',
        refId: id,
        heading: data.subject,
        lines: [
          `From: ${data.name}`,
          `Phone: ${data.phone}`,
          `Email: ${data.email}`,
          data.company ? `Company: ${data.company}` : '',
          data.city ? `City: ${data.city}` : '',
          `Message: ${data.message}`,
        ],
      })
      .catch((error) => this.logger.warn(`Admin alert failed: ${error.message}`));

    void this.notifications
      .acknowledge({
        to: data.email,
        name: data.name,
        kind: 'general',
        refType: 'contact-message',
        refId: id,
      })
      .catch((error) => this.logger.warn(`Acknowledgement failed: ${error.message}`));

    return { ok: true, id, reference: `MSG-${id.slice(-6).toUpperCase()}` };
  }

  /* ─────────────────────── job applications ─────────────────────── */

  async createJobApplication(
    input: JobApplicationInput,
    file?: Express.Multer.File,
  ): Promise<CreatedRecord> {
    const { hp, ...data } = input;
    void hp;

    const job = await this.jobs.findPublishedById(data.jobId);
    if (job.status !== 'published') {
      throw new BadRequestException('This role is closed and no longer accepting applications');
    }

    const duplicate = await this.applications
      .findOne({ jobId: job._id, $or: [{ email: data.email }, { phone: data.phone }] })
      .select({ _id: 1 })
      .lean()
      .exec();

    if (duplicate) {
      throw new ConflictException('You have already applied to this role');
    }

    const resume = await this.storeResume(file, false);

    try {
      const application = await this.applications.create({
        jobId: job._id,
        jobTitle: job.title,
        jobSlug: job.slug,
        name: data.name,
        phone: data.phone,
        email: data.email,
        coverNote: data.coverNote ?? '',
        currentCtc: data.currentCtc ?? '',
        expectedCtc: data.expectedCtc ?? '',
        noticePeriod: data.noticePeriod ?? '',
        resume: resume ?? null,
        status: 'applied',
      });

      const id = application._id.toString();
      await this.jobs.incrementApplicationCount(job._id.toString());

      void this.notifications
        .notifyAdmin({
          refType: 'application',
          refId: id,
          heading: `${data.name} applied for ${job.title} (${job.city})`,
          lines: [
            `Phone: ${data.phone}`,
            `Email: ${data.email}`,
            resume ? `Resume: ${resume.url}` : 'Resume: not attached',
            data.noticePeriod ? `Notice: ${data.noticePeriod}` : '',
            data.expectedCtc ? `Expected CTC: ${data.expectedCtc}` : '',
            data.coverNote ? `Note: ${data.coverNote}` : '',
          ],
        })
        .catch((error) => this.logger.warn(`Admin alert failed: ${error.message}`));

      void this.notifications
        .acknowledge({
          to: data.email,
          name: data.name,
          kind: 'candidate',
          refType: 'application',
          refId: id,
        })
        .catch((error) => this.logger.warn(`Acknowledgement failed: ${error.message}`));

      return {
        ok: true,
        id,
        reference: `APP-${id.slice(-6).toUpperCase()}`,
        ...(resume ? { resumeUrl: resume.url } : {}),
      };
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('You have already applied to this role');
      }
      throw error;
    }
  }

  /* ─────────────────────────── helpers ─────────────────────────── */

  private async storeResume(
    file: Express.Multer.File | undefined,
    required: boolean,
  ): Promise<StoredFile | undefined> {
    if (!file) {
      if (required) assertValidResume(file as unknown as Express.Multer.File);
      return undefined;
    }
    assertValidResume(file);
    return this.uploads.storeResume(file);
  }

  private leadFields(type: LeadType, payload: Record<string, unknown>) {
    const text = (key: string): string => String(payload[key] ?? '');

    switch (type) {
      case 'employer':
        return {
          name: text('name'),
          phone: text('phone'),
          email: text('email'),
          company: text('company'),
          summary: `${text('role')} · ${text('openings')} openings`,
        };
      case 'candidate':
        return {
          name: text('name'),
          phone: text('phone'),
          email: text('email'),
          summary: `${text('role')} · ${text('experience')} yrs`,
        };
      case 'modal':
        return {
          name: text('name'),
          phone: text('phone'),
          email: text('email'),
          company: text('company'),
          summary: text('need') || 'Consultation callback',
        };
      case 'early-access':
      default:
        return {
          name: text('name'),
          email: text('email'),
          company: text('company'),
          summary: text('interest') || 'Platform early access',
        };
    }
  }

  private describePayload(payload: Record<string, unknown>): string[] {
    return Object.entries(payload)
      .filter(([key, value]) => key !== 'type' && key !== 'hp' && value !== undefined && value !== '')
      .map(([key, value]) => `${key}: ${String(value)}`);
  }

  async findApplicationById(id: string) {
    return this.applications.findById(new Types.ObjectId(id)).lean().exec();
  }
}
