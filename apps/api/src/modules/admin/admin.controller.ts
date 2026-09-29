import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import {
  applicationUpdateSchema,
  candidateUpdateSchema,
  enquiryUpdateSchema,
  inboxQuerySchema,
  leadListQuerySchema,
  leadUpdateSchema,
  messageUpdateSchema,
} from '@oak/validators';
import { AuthUser, CurrentUser, JwtAuthGuard, RolesGuard, Staff } from '../../common/auth';
import { Zod } from '../../common/zod';
import { AdminService, InboxPatch, InboxQuery, ResumeOwner } from './admin.service';

type Query = InboxQuery;
type Patch = InboxPatch;

/**
 * Any signed-in teammate can read the inbox (that is what the `viewer` role is for)
 * but only admins/recruiters may change anything.
 */
@ApiTags('admin:inbox')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Dashboard counters and recent activity' })
  overview() {
    return this.admin.overview();
  }

  /* ─────────────────────────────── jobs ─────────────────────────────── */

  @Get('jobs')
  @ApiOperation({ summary: 'Jobs board for admins — drafts and closed roles included' })
  listJobs(
    @Query(Zod(inboxQuerySchema)) query: Query & { status?: 'published' | 'draft' | 'closed' },
  ) {
    return this.admin.listJobs(query);
  }

  /* ────────────────────────────── leads ────────────────────────────── */

  @Get('leads')
  listLeads(@Query(Zod(leadListQuerySchema)) query: Query & { type?: string }) {
    return this.admin.listLeads(query);
  }

  @Patch('leads/:id')
  @Staff()
  updateLead(
    @Param('id') id: string,
    @Body(Zod(leadUpdateSchema)) body: Patch,
    @CurrentUser() user: AuthUser,
  ) {
    return this.admin.updateLead(id, body, user.email);
  }

  /* ──────────────────────── employer enquiries ─────────────────────── */

  @Get('enquiries')
  listEnquiries(@Query(Zod(inboxQuerySchema)) query: Query) {
    return this.admin.listEnquiries(query);
  }

  @Patch('enquiries/:id')
  @Staff()
  updateEnquiry(
    @Param('id') id: string,
    @Body(Zod(enquiryUpdateSchema)) body: Patch,
    @CurrentUser() user: AuthUser,
  ) {
    return this.admin.updateEnquiry(id, body, user.email);
  }

  /* ─────────────────────────── applications ────────────────────────── */

  @Get('applications')
  listApplications(@Query(Zod(inboxQuerySchema)) query: Query) {
    return this.admin.listApplications(query);
  }

  @Patch('applications/:id')
  @Staff()
  @ApiOperation({ summary: 'Move an application through the hiring pipeline' })
  updateApplication(
    @Param('id') id: string,
    @Body(Zod(applicationUpdateSchema)) body: Patch,
    @CurrentUser() user: AuthUser,
  ) {
    return this.admin.updateApplication(id, body, user.email);
  }

  /* ──────────────────────────── candidates ─────────────────────────── */

  @Get('candidates')
  listCandidates(@Query(Zod(inboxQuerySchema)) query: Query) {
    return this.admin.listCandidates(query);
  }

  @Patch('candidates/:id')
  @Staff()
  updateCandidate(
    @Param('id') id: string,
    @Body(Zod(candidateUpdateSchema)) body: Patch,
    @CurrentUser() user: AuthUser,
  ) {
    return this.admin.updateCandidate(id, body, user.email);
  }

  /* ───────────────────────── contact messages ──────────────────────── */

  @Get('contact-messages')
  listMessages(@Query(Zod(inboxQuerySchema)) query: Query) {
    return this.admin.listMessages(query);
  }

  @Patch('contact-messages/:id')
  @Staff()
  updateMessage(
    @Param('id') id: string,
    @Body(Zod(messageUpdateSchema)) body: Patch,
    @CurrentUser() user: AuthUser,
  ) {
    return this.admin.updateMessage(id, body, user.email);
  }

  /* ───────────────────────────── metadata ──────────────────────────── */

  @Get('notifications')
  @ApiOperation({ summary: 'Delivery log for every email/WhatsApp notification' })
  notifications() {
    return this.admin.listNotifications();
  }

  @Get('resumes/:owner/:id')
  @ApiOperation({ summary: 'Redirect to the stored resume file (Cloudinary or local)' })
  async resume(
    @Param('owner') owner: ResumeOwner,
    @Param('id') id: string,
    @Res() response: Response,
  ) {
    const resume = await this.admin.resumeUrl(owner, id);
    response.redirect(resume.url as string);
  }
}
