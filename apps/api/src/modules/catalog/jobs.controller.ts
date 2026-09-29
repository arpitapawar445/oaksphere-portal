import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { jobCreateSchema, jobListQuerySchema, jobUpdateSchema } from '@oak/validators';
import { CurrentUser, JwtAuthGuard, RolesGuard, Staff, AuthUser } from '../../common/auth';
import { Zod } from '../../common/zod';
import { JobsService } from './jobs.service';

@ApiTags('jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Get()
  @ApiOperation({ summary: 'Paginated, filterable list of published roles' })
  list(@Query(Zod(jobListQuerySchema)) query: Parameters<JobsService['list']>[0]) {
    return this.jobs.list(query);
  }

  @Get('filters')
  @ApiOperation({ summary: 'Cities / industries available for the filter bar' })
  filters() {
    return this.jobs.filterOptions();
  }

  @Get('stats/pipeline')
  @ApiOperation({ summary: 'Live hiring pipeline counters' })
  pipeline() {
    return this.jobs.pipelineStats();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Single published role by slug (increments view count)' })
  detail(@Param('slug') slug: string) {
    return this.jobs.findPublishedBySlug(slug);
  }

  /* ─────────────────── admin (spec §6: POST/PATCH/DELETE /jobs) ─────────────────── */

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Staff()
  @ApiOperation({ summary: 'Create a job (admin/recruiter)' })
  create(
    @Body(Zod(jobCreateSchema)) body: Parameters<JobsService['create']>[0],
    @CurrentUser() user: AuthUser,
  ) {
    return this.jobs.create(body, user.email);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Staff()
  @ApiOperation({ summary: 'Update a job (admin/recruiter)' })
  update(
    @Param('id') id: string,
    @Body(Zod(jobUpdateSchema)) body: Parameters<JobsService['update']>[1],
  ) {
    return this.jobs.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Staff()
  @ApiOperation({ summary: 'Close a role (soft delete — applicant history is preserved)' })
  remove(@Param('id') id: string) {
    return this.jobs.softDelete(id);
  }
}
