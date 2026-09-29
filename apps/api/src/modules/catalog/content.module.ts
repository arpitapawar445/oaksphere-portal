import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ContentAdminController } from './content.admin.controller';
import { ContentController } from './content.controller';
import { ContentService } from './content.service';
import { JobsModule } from './jobs.module';

@Module({
  imports: [JobsModule, AuthModule],
  controllers: [ContentController, ContentAdminController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
