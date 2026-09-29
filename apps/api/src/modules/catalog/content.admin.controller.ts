import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  faqCreateSchema,
  faqUpdateSchema,
  industryCreateSchema,
  industryUpdateSchema,
  insightCreateSchema,
  insightUpdateSchema,
  serviceCreateSchema,
  serviceUpdateSchema,
  testimonialCreateSchema,
  testimonialUpdateSchema,
} from '@oak/validators';
import { ZodSchema } from 'zod';
import { JwtAuthGuard, RolesGuard, Staff } from '../../common/auth';
import { parseOrThrow } from '../../common/zod';
import { CmsKind, ContentService } from './content.service';

const CREATE_SCHEMAS: Record<CmsKind, ZodSchema> = {
  services: serviceCreateSchema,
  industries: industryCreateSchema,
  faqs: faqCreateSchema,
  testimonials: testimonialCreateSchema,
  insights: insightCreateSchema,
};

const UPDATE_SCHEMAS: Record<CmsKind, ZodSchema> = {
  services: serviceUpdateSchema,
  industries: industryUpdateSchema,
  faqs: faqUpdateSchema,
  testimonials: testimonialUpdateSchema,
  insights: insightUpdateSchema,
};

/** Read is open to every signed-in teammate; writes require admin or recruiter. */
@ApiTags('admin:content')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ContentAdminController {
  constructor(private readonly content: ContentService) {}

  private create(kind: CmsKind, body: unknown) {
    return this.content.create(kind, parseOrThrow(CREATE_SCHEMAS[kind], body) as Record<string, unknown>);
  }

  private update(kind: CmsKind, id: string, body: unknown) {
    return this.content.update(
      kind,
      id,
      parseOrThrow(UPDATE_SCHEMAS[kind], body) as Record<string, unknown>,
    );
  }

  /* ─────────────────────────── services ─────────────────────────── */

  @Get('services')
  @ApiOperation({ summary: 'All services including inactive' })
  listServices() {
    return this.content.list('services', { includeInactive: true });
  }

  @Post('services')
  @Staff()
  createService(@Body() body: unknown) {
    return this.create('services', body);
  }

  @Patch('services/:id')
  @Staff()
  updateService(@Param('id') id: string, @Body() body: unknown) {
    return this.update('services', id, body);
  }

  @Delete('services/:id')
  @Staff()
  deleteService(@Param('id') id: string) {
    return this.content.remove('services', id);
  }

  /* ────────────────────────── industries ────────────────────────── */

  @Get('industries')
  listIndustries() {
    return this.content.list('industries', { includeInactive: true });
  }

  @Post('industries')
  @Staff()
  createIndustry(@Body() body: unknown) {
    return this.create('industries', body);
  }

  @Patch('industries/:id')
  @Staff()
  updateIndustry(@Param('id') id: string, @Body() body: unknown) {
    return this.update('industries', id, body);
  }

  @Delete('industries/:id')
  @Staff()
  deleteIndustry(@Param('id') id: string) {
    return this.content.remove('industries', id);
  }

  /* ───────────────────────────── faqs ───────────────────────────── */

  @Get('faqs')
  listFaqs() {
    return this.content.list('faqs', { includeInactive: true });
  }

  @Post('faqs')
  @Staff()
  createFaq(@Body() body: unknown) {
    return this.create('faqs', body);
  }

  @Patch('faqs/:id')
  @Staff()
  updateFaq(@Param('id') id: string, @Body() body: unknown) {
    return this.update('faqs', id, body);
  }

  @Delete('faqs/:id')
  @Staff()
  deleteFaq(@Param('id') id: string) {
    return this.content.remove('faqs', id);
  }

  /* ───────────────────────── testimonials ───────────────────────── */

  @Get('testimonials')
  listTestimonials() {
    return this.content.list('testimonials', { includeInactive: true });
  }

  @Post('testimonials')
  @Staff()
  createTestimonial(@Body() body: unknown) {
    return this.create('testimonials', body);
  }

  @Patch('testimonials/:id')
  @Staff()
  updateTestimonial(@Param('id') id: string, @Body() body: unknown) {
    return this.update('testimonials', id, body);
  }

  @Delete('testimonials/:id')
  @Staff()
  deleteTestimonial(@Param('id') id: string) {
    return this.content.remove('testimonials', id);
  }

  /* ─────────────────────────── insights ─────────────────────────── */

  @Get('insights')
  listInsights() {
    return this.content.list('insights', { includeInactive: true });
  }

  @Post('insights')
  @Staff()
  createInsight(@Body() body: unknown) {
    return this.create('insights', body);
  }

  @Patch('insights/:id')
  @Staff()
  updateInsight(@Param('id') id: string, @Body() body: unknown) {
    return this.update('insights', id, body);
  }

  @Delete('insights/:id')
  @Staff()
  deleteInsight(@Param('id') id: string) {
    return this.content.remove('insights', id);
  }
}
