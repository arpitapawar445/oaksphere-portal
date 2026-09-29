import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { loginSchema, userCreateSchema, userUpdateSchema } from '@oak/validators';
import {
  AdminOnly,
  AuthUser,
  CurrentUser,
  IS_PUBLIC_KEY,
  JwtAuthGuard,
  RolesGuard,
} from '../../common/auth';
import { Zod } from '../../common/zod';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @SetMetadata(IS_PUBLIC_KEY, true)
  @ApiOperation({ summary: 'Sign in and receive an 8-hour JWT' })
  login(@Body(Zod(loginSchema)) body: { email: string; password: string }) {
    return this.auth.login(body.email, body.password);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Current session' })
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }
}

@ApiTags('admin:users')
@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@AdminOnly()
export class UsersAdminController {
  constructor(private readonly auth: AuthService) {}

  @Get()
  list() {
    return this.auth.listUsers();
  }

  @Post()
  create(@Body(Zod(userCreateSchema)) body: Parameters<AuthService['createUser']>[0]) {
    return this.auth.createUser(body);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body(Zod(userUpdateSchema)) body: Parameters<AuthService['updateUser']>[1],
  ) {
    return this.auth.updateUser(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deactivate a teammate (history is preserved)' })
  deactivate(@Param('id') id: string) {
    return this.auth.deactivate(id);
  }
}
