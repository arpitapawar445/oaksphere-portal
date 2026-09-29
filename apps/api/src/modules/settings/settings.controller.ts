import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { settingsUpdateSchema } from '@oak/validators';
import { JwtAuthGuard, RolesGuard, Staff } from '../../common/auth';
import { Zod } from '../../common/zod';
import { SettingsService } from './settings.service';

@ApiTags('settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get('public')
  @ApiOperation({ summary: 'Contact details, stats and taglines used across the site' })
  getPublic() {
    return this.settings.getPublic();
  }
}

@ApiTags('admin:settings')
@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsAdminController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  detail() {
    return this.settings.getDocument();
  }

  @Patch()
  @Staff()
  @ApiOperation({ summary: 'Update site-wide contact details, stats or taglines' })
  update(@Body(Zod(settingsUpdateSchema)) body: Record<string, unknown>) {
    return this.settings.update(body);
  }
}
