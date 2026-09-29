import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard, RolesGuard } from '../../common/auth';
import { AuthController, UsersAdminController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') ?? 'dev-only-insecure-secret',
        signOptions: {
          // jsonwebtoken accepts "8h"; its typings only model literal unions.
          expiresIn: (config.get<string>('JWT_EXPIRES_IN') ?? '8h') as unknown as number,
        },
      }),
    }),
  ],
  controllers: [AuthController, UsersAdminController],
  providers: [AuthService, JwtAuthGuard, RolesGuard],
  exports: [AuthService, JwtAuthGuard, RolesGuard, JwtModule],
})
export class AuthModule {}
