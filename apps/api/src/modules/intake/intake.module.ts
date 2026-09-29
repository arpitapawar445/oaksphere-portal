import { Module } from '@nestjs/common';
import { JobsModule } from '../catalog/jobs.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { UploadsModule } from '../uploads/uploads.module';
import { ApplicationsController, UploadsController } from './applications.controller';
import { IntakeController } from './intake.controller';
import { IntakeService } from './intake.service';

@Module({
  imports: [JobsModule, UploadsModule, NotificationsModule],
  controllers: [IntakeController, ApplicationsController, UploadsController],
  providers: [IntakeService],
  exports: [IntakeService],
})
export class IntakeModule {}
