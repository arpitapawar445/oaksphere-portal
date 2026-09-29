import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { ROLES, Role } from '../models/user.model';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  name: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  name: string;
}

export const IS_PUBLIC_KEY = 'oak:isPublic';
/** Marks a route as reachable without a token (used on the auth controller itself). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'oak:roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser =>
    context.switchToHttp().getRequest<Request & { user: AuthUser }>().user,
);

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const header = request.headers.authorization ?? '';
    const [scheme, bearer] = header.split(' ');

    // Read-only routes also accept `?token=` so file downloads can use a plain link
    // (an <a> tag cannot set an Authorization header). Restricted to GET on purpose.
    const queryToken =
      request.method === 'GET' ? (request.query as { token?: string }).token : undefined;

    const token = scheme?.toLowerCase() === 'bearer' && bearer ? bearer : queryToken;

    if (!token) {
      throw new UnauthorizedException('Authentication required');
    }

    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(token, {
        secret: this.config.get<string>('JWT_SECRET'),
      });
      if (!payload?.sub) throw new Error('malformed token');
      request.user = {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
        name: payload.name,
      };
      return true;
    } catch {
      throw new UnauthorizedException('Session expired or invalid. Please sign in again.');
    }
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;

    const user = context.switchToHttp().getRequest<Request & { user?: AuthUser }>().user;
    if (!user) throw new UnauthorizedException('Authentication required');
    if (!ROLES.includes(user.role) || !required.includes(user.role)) {
      throw new ForbiddenException(`This action requires the ${required.join(' or ')} role`);
    }
    return true;
  }
}

/** Convenience for controllers: any signed-in recruiter/admin can mutate data. */
export const Staff = () => Roles('admin', 'recruiter');
export const AdminOnly = () => Roles('admin');
