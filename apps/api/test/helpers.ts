import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';
import { getConnectionToken } from '@nestjs/mongoose';
import { Server } from 'http';
import { join } from 'path';
import { tmpdir } from 'os';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/modules/auth/auth.service';
import { SettingsService } from '../src/modules/settings/settings.service';

export const API = '/api/v1';
export const TEST_ADMIN_EMAIL = 'admin@oaksphereconnect.com';
export const TEST_ADMIN_PASSWORD = 'TestPassw0rd!';
export const DB_NAME = 'oaksphere_test';

export interface TestContext {
  app: INestApplication;
  mongo: MongoMemoryServer;
  connection: Connection;
  server: () => Server;
  adminToken: string;
  login: (email: string, password: string) => Promise<string>;
  close: () => Promise<void>;
}

const setEnvDefaults = (): void => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret';
  process.env.JWT_EXPIRES_IN = '1h';
  process.env.ADMIN_SEED_EMAIL = TEST_ADMIN_EMAIL;
  process.env.ADMIN_SEED_PASSWORD = TEST_ADMIN_PASSWORD;
  process.env.BACKEND_URL = 'http://localhost:4000';
  process.env.FRONTEND_URL = 'http://localhost:3000';
  process.env.RATE_LIMIT_DISABLED = 'true';
  process.env.CLOUDINARY_URL = '';
  process.env.SMTP_HOST = '';
  process.env.WHATSAPP_TOKEN = '';
  // Keep test uploads out of the repository.
  process.env.UPLOAD_DIR = join(tmpdir(), 'oaksphere-test-uploads');
};

export const createTestContext = async (): Promise<TestContext> => {
  setEnvDefaults();

  const mongo = await MongoMemoryServer.create({ instance: { dbName: DB_NAME } });
  process.env.MONGODB_URI = mongo.getUri(DB_NAME);

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  // Mirrors main.ts so tests hit the same paths as production.
  app.setGlobalPrefix(API.replace(/^\//, ''), { exclude: ['healthz'] });
  await app.init();

  const connection = app.get<Connection>(getConnectionToken());
  // Unique index creation is async; wait once so duplicate-key paths are real.
  await connection.syncIndexes().catch(() => undefined);

  await app.get(AuthService).ensureSeedAdmin(TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD, 'Test Admin');
  await app.get(SettingsService).getDocument();

  const http = (): Server => app.getHttpServer() as Server;
  const login = async (email: string, password: string): Promise<string> => {
    const response = await request(http()).post(`${API}/auth/login`).send({ email, password }).expect(201);
    return response.body.accessToken as string;
  };

  const adminToken = await login(TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD);

  return {
    app,
    mongo,
    connection,
    server: http,
    adminToken,
    login,
    close: async () => {
      await app.close();
      await mongo.stop();
    },
  };
};

/** Fire-and-forget notifications settle on the next few event-loop turns. */
export const settle = (ms = 250): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

/** Minimal but structurally valid PDF payload for upload tests. */
export const pdfBuffer = (sizeInBytes = 2048): Buffer =>
  Buffer.concat([
    Buffer.from('%PDF-1.4\n%âãÏÓ\n'),
    Buffer.alloc(Math.max(0, sizeInBytes - 16), 0x20),
    Buffer.from('%EOF'),
  ]);
