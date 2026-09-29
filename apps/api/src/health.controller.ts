import { Controller, Get } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Connection } from 'mongoose';
import { isMemoryMongo } from './database/memory-mongo';

const READY_STATES: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
  99: 'uninitialized',
};

/** readyState can lag a dying database, so ask it directly — but never hold the probe hostage. */
const PING_TIMEOUT_MS = 1500;

const withTimeout = async <T>(promise: Promise<T>, ms: number): Promise<T> =>
  Promise.race([
    promise,
    new Promise<never>((_resolve, reject) => setTimeout(() => reject(new Error(`ping timed out after ${ms}ms`)), ms)),
  ]);

@ApiTags('health')
@Controller('healthz')
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get()
  @ApiOperation({
    summary: 'Liveness probe — used by Render/Koyeb, UptimeRobot and the site’s “reconnecting” banner',
  })
  async check() {
    const state = READY_STATES[this.connection.readyState] ?? 'unknown';
    let connected = this.connection.readyState === 1;
    let latencyMs: number | null = null;

    if (connected && this.connection.db) {
      const started = Date.now();
      try {
        await withTimeout(this.connection.db.admin().ping(), PING_TIMEOUT_MS);
        latencyMs = Date.now() - started;
      } catch {
        connected = false;
      }
    }

    return {
      ok: connected,
      status: connected ? 'connected' : state === 'connected' ? 'disconnected' : state,
      database: this.connection.name ?? 'unknown',
      // No credentials here — just enough for the banner to say *which* database is being retried.
      host: this.connection.host ?? 'unknown',
      mode: isMemoryMongo() ? 'memory' : 'uri',
      latencyMs,
      message: connected
        ? null
        : 'MongoDB is not answering — content lists may be empty and new submissions will fail.',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
