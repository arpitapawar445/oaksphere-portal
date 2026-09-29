import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AUDIENCES, Audience } from '@oak/validators';
import { ContentService } from './content.service';

const isAudience = (value?: string): value is Audience =>
  !!value && (AUDIENCES as readonly string[]).includes(value);

@ApiTags('content')
@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('content/public')
  @ApiOperation({ summary: 'Everything the marketing pages need, in one request' })
  snapshot() {
    return this.content.publicContent();
  }

  @Get('services')
  listServices() {
    return this.content.list('services');
  }

  @Get('services/:slug')
  serviceDetail(@Param('slug') slug: string) {
    return this.content.bySlug('services', slug);
  }

  @Get('industries')
  listIndustries() {
    return this.content.list('industries');
  }

  @Get('industries/:slug')
  @ApiOperation({ summary: 'Industry detail with sample published roles' })
  industryDetail(@Param('slug') slug: string) {
    return this.content.industryDetail(slug);
  }

  @Get('faqs')
  listFaqs(@Query('audience') audience?: string) {
    return this.content.list('faqs', {
      audience: isAudience(audience) ? audience : undefined,
    });
  }

  @Get('testimonials')
  listTestimonials() {
    return this.content.list('testimonials');
  }

  @Get('insights')
  listInsights(@Query('limit') limit?: string) {
    const parsed = Number(limit);
    return this.content.list('insights', {
      limit: Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 50) : undefined,
    });
  }

  @Get('insights/:slug')
  insightDetail(@Param('slug') slug: string) {
    return this.content.bySlug('insights', slug);
  }
}
