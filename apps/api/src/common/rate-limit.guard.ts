import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Fixed-window, in-memory rate limit for write endpoints (spec §5: 5/min/IP).
 * Deliberately dependency-free so it also works on a single free-tier instance.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, number[]>();
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly disabled: boolean;
  private lastSweep = Date.now();

  constructor(private readonly config: ConfigService) {
    this.limit = Number(this.config.get('RATE_LIMIT_POST') ?? 5);
    this.windowMs = Number(this.config.get('RATE_LIMIT_WINDOW_MS') ?? 60_000);
    // Explicit opt-out only — tests toggle this so the limiter stays verifiable.
    this.disabled = this.config.get('RATE_LIMIT_DISABLED') === 'true';
  }

  canActivate(context: ExecutionContext): boolean {
    if (this.disabled || this.limit <= 0) return true;

    const request = context.switchToHttp().getRequest<Request>();
    if (!WRITE_METHODS.has(request.method)) return true;
    // Never throttle the health probe used by uptime monitors.
    if (request.path === '/healthz') return true;

    const now = Date.now();
    this.sweep(now);

    const key = `${this.clientIp(request)}:${request.method}:${request.route?.path ?? request.path}`;
    const timestamps = (this.hits.get(key) ?? []).filter((at) => now - at < this.windowMs);

    if (timestamps.length >= this.limit) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((this.windowMs - (now - timestamps[0])) / 1000),
      );
      const response = context.switchToHttp().getResponse<Response>();
      response.setHeader('Retry-After', String(retryAfterSeconds));
      throw new HttpException(
        {
          message: `Too many requests. Please try again in ${retryAfterSeconds} seconds.`,
          retryAfter: retryAfterSeconds,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    timestamps.push(now);
    this.hits.set(key, timestamps);
    return true;
  }

  private clientIp(request: Request): string {
    const forwarded = request.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim();
    return request.ip ?? request.socket?.remoteAddress ?? 'unknown';
  }

  /** Drop stale buckets so long-running processes do not leak memory. */
  private sweep(now: number): void {
    if (now - this.lastSweep < this.windowMs) return;
    this.lastSweep = now;
    for (const [key, timestamps] of this.hits) {
      const fresh = timestamps.filter((at) => now - at < this.windowMs);
      if (fresh.length) this.hits.set(key, fresh);
      else this.hits.delete(key);
    }
  }
}
