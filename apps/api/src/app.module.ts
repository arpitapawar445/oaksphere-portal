import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { RateLimitGuard } from './common/rate-limit.guard';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health.controller';
import { ModelsModule } from './models/models.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuthModule } from './modules/auth/auth.module';
import { ContentModule } from './modules/catalog/content.module';
import { JobsModule } from './modules/catalog/jobs.module';
import { IntakeModule } from './modules/intake/intake.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { SettingsModule } from './modules/settings/settings.module';
import { UploadsModule } from './modules/uploads/uploads.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env', '../../.env'],
    }),
    DatabaseModule,
    ModelsModule,
    AuthModule,
    JobsModule,
    ContentModule,
    SettingsModule,
    UploadsModule,
    NotificationsModule,
    IntakeModule,
    AdminModule,
  ],
  controllers: [HealthController],
  providers: [
    // Applies the 5/min/IP write throttle to every POST/PATCH/DELETE route.
    { provide: APP_GUARD, useClass: RateLimitGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
