import { MongoMemoryServer } from 'mongodb-memory-server';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { Server } from 'http';
import { join } from 'path';
import { tmpdir } from 'os';
import { AppModule } from '../src/app.module';

const API = '/api/v1';
const DB_NAME = 'oaksphere_ratelimit_test';
const LIMIT = 3;

describe('rate limiting', () => {
  let app: INestApplication;
  let mongo: MongoMemoryServer;

  const lead = {
    type: 'early-access',
    name: 'Rate Limit Tester',
    email: 'ratelimit@example.com',
  };

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-secret-test-secret-test-secret';
    process.env.UPLOAD_DIR = join(tmpdir(), 'oaksphere-test-uploads');
    // The limiter must actually be active for this suite.
    process.env.RATE_LIMIT_DISABLED = 'false';
    process.env.RATE_LIMIT_POST = String(LIMIT);
    process.env.RATE_LIMIT_WINDOW_MS = '60000';
    process.env.MONGODB_URI = '';

    mongo = await MongoMemoryServer.create({ instance: { dbName: DB_NAME } });
    process.env.MONGODB_URI = mongo.getUri(DB_NAME);

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1', { exclude: ['healthz'] });
    await app.init();
  }, 180_000);

  afterAll(async () => {
    await app?.close();
    await mongo?.stop();
  });

  const server = (): Server => app.getHttpServer() as Server;

  it('throttles repeated writes per IP with 429 and a Retry-After header', async () => {
    for (let attempt = 0; attempt < LIMIT; attempt += 1) {
      await request(server()).post(`${API}/leads`).send(lead).expect(201);
    }

    const blocked = await request(server()).post(`${API}/leads`).send(lead).expect(429);
    expect(blocked.headers['retry-after']).toBeDefined();
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
    expect(blocked.body.message).toContain('Too many requests');
  });

  it('never throttles read endpoints or the health probe', async () => {
    for (let attempt = 0; attempt < LIMIT * 4; attempt += 1) {
      await request(server()).get(`${API}/jobs`).expect(200);
    }
    await request(server()).get('/healthz').expect(200);
  });
});
