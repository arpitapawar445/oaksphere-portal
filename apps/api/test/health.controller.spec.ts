import { Connection } from 'mongoose';
import { HealthController } from '../src/health.controller';

const makeConnection = (overrides: Partial<Record<string, unknown>> = {}): Connection =>
  ({
    readyState: 1,
    name: 'oaksphere',
    host: '127.0.0.1',
    db: { admin: () => ({ ping: async () => undefined }) },
    ...overrides,
  }) as unknown as Connection;

describe('HealthController', () => {
  it('reports a live database with latency', async () => {
    const response = await new HealthController(makeConnection()).check();
    expect(response).toMatchObject({ ok: true, status: 'connected', mode: 'uri', message: null });
    expect(typeof response.latencyMs).toBe('number');
    expect(response.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it('calls the database out as down when ping fails, even though readyState still says connected', async () => {
    const connection = makeConnection({
      db: { admin: () => ({ ping: async () => Promise.reject(new Error('server is gone')) }) },
    });
    const response = await new HealthController(connection).check();
    expect(response.ok).toBe(false);
    expect(response.status).toBe('disconnected');
    expect(response.message).toContain('MongoDB is not answering');
    expect(response.latencyMs).toBeNull();
  });

  it('gives up on a hanging ping instead of stalling the probe', async () => {
    const connection = makeConnection({
      db: { admin: () => ({ ping: () => new Promise<never>(() => undefined) }) },
    });
    const started = Date.now();
    const response = await new HealthController(connection).check();
    expect(Date.now() - started).toBeLessThan(4000);
    expect(response.ok).toBe(false);
  }, 10_000);

  it('reports disconnected without pinging when the driver already lost the connection', async () => {
    const connection = makeConnection({ readyState: 0, db: null });
    const response = await new HealthController(connection).check();
    expect(response).toMatchObject({ ok: false, status: 'disconnected' });
  });
});
