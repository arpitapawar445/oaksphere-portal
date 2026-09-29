import {
  Body,
  Controller,
  Headers,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  candidateApplicationSchema,
  contactMessageSchema,
  employerEnquirySchema,
  leadSchema,
} from '@oak/validators';
import { RESUME_FIELD_NAME, resumeMulterOptions } from '../../common/multer.options';
import { Zod } from '../../common/zod';
import { IntakeService } from './intake.service';

const pageFrom = (referer?: string): string | undefined => {
  if (!referer) return undefined;
  try {
    return new URL(referer).pathname;
  } catch {
    return undefined;
  }
};

@ApiTags('intake')
@Controller()
export class IntakeController {
  constructor(private readonly intake: IntakeService) {}

  @Post('leads')
  @ApiOperation({
    summary: 'Unified lead capture (homepage Quick Inquiry, consultation modal, early access)',
  })
  createLead(@Body(Zod(leadSchema)) body: Parameters<IntakeService['createLead']>[0]) {
    return this.intake.createLead(body);
  }

  @Post('employer-enquiries')
  @ApiOperation({ summary: 'Employer hiring requirement (/employers)' })
  createEmployerEnquiry(
    @Body(Zod(employerEnquirySchema)) body: Parameters<IntakeService['createEmployerEnquiry']>[0],
    @Headers('referer') referer?: string,
  ) {
    return this.intake.createEmployerEnquiry(body, pageFrom(referer));
  }

  @Post('candidate-applications')
  @UseInterceptors(FileInterceptor(RESUME_FIELD_NAME, resumeMulterOptions))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['fullName', 'phone', 'email', 'preferredRole', 'experience', 'resume'],
      properties: {
        fullName: { type: 'string' },
        phone: { type: 'string' },
        email: { type: 'string' },
        preferredRole: { type: 'string' },
        experience: { type: 'string' },
        currentCity: { type: 'string' },
        skills: { type: 'string' },
        message: { type: 'string' },
        resume: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOperation({ summary: 'Candidate profile with resume upload (/candidates)' })
  createCandidate(
    @Body(Zod(candidateApplicationSchema))
    body: Parameters<IntakeService['createCandidateApplication']>[0],
    @UploadedFile() resume?: Express.Multer.File,
    @Headers('referer') referer?: string,
  ) {
    return this.intake.createCandidateApplication(body, resume, pageFrom(referer));
  }

  @Post('contact-messages')
  @ApiOperation({ summary: 'General enquiry (/contact)' })
  createContactMessage(
    @Body(Zod(contactMessageSchema)) body: Parameters<IntakeService['createContactMessage']>[0],
    @Headers('referer') referer?: string,
  ) {
    return this.intake.createContactMessage(body, pageFrom(referer));
  }
}
