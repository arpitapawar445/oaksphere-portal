import { Body, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { jobApplicationSchema } from '@oak/validators';
import { RESUME_FIELD_NAME, resumeMulterOptions } from '../../common/multer.options';
import { Zod } from '../../common/zod';
import { assertValidResume } from '../../common/utils';
import { extractProfileFromResumeText } from '../uploads/resume-profile';
import { extractResumeText } from '../uploads/resume-text';
import { UploadsService } from '../uploads/uploads.service';
import { IntakeService } from './intake.service';

@ApiTags('intake')
@Controller()
export class ApplicationsController {
  constructor(private readonly intake: IntakeService) {}

  @Post('applications')
  @UseInterceptors(FileInterceptor(RESUME_FIELD_NAME, resumeMulterOptions))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['jobId', 'name', 'phone', 'email'],
      properties: {
        jobId: { type: 'string' },
        name: { type: 'string' },
        phone: { type: 'string' },
        email: { type: 'string' },
        coverNote: { type: 'string' },
        currentCtc: { type: 'string' },
        expectedCtc: { type: 'string' },
        noticePeriod: { type: 'string' },
        resume: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOperation({
    summary: 'Apply to a role — 409 on duplicate, 400 when the role is closed',
  })
  apply(
    @Body(Zod(jobApplicationSchema)) body: Parameters<IntakeService['createJobApplication']>[0],
    @UploadedFile() resume?: Express.Multer.File,
  ) {
    return this.intake.createJobApplication(body, resume);
  }
}

@ApiTags('intake')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post('resume')
  @UseInterceptors(FileInterceptor(RESUME_FIELD_NAME, resumeMulterOptions))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: { type: 'object', properties: { resume: { type: 'string', format: 'binary' } } },
  })
  @ApiOperation({ summary: 'Upload a resume first, then attach the returned URL' })
  async uploadResume(@UploadedFile() resume?: Express.Multer.File) {
    const file = assertValidResume(resume);
    const stored = await this.uploads.storeResume(file);
    return { ok: true, ...stored };
  }

  @Post('resume-parse')
  @UseInterceptors(FileInterceptor(RESUME_FIELD_NAME, resumeMulterOptions))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: { type: 'object', properties: { resume: { type: 'string', format: 'binary' } } },
  })
  @ApiOperation({
    summary:
      'Read a resume in memory and suggest form values — nothing is stored, the submit still sends the file',
  })
  async parseResume(@UploadedFile() resume?: Express.Multer.File) {
    const file = assertValidResume(resume);
    const text = await extractResumeText(file);
    if (!text) {
      return {
        ok: true,
        parsed: {},
        found: [],
        note: 'Could not read this file automatically — please fill the fields manually.',
      };
    }
    const { found, ...parsed } = extractProfileFromResumeText(text);
    return { ok: true, parsed, found };
  }
}
