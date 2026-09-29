import { Logger } from '@nestjs/common';

const logger = new Logger('MemoryMongo');

interface MemoryServer {
  getUri(dbName?: string): string;
  stop(): Promise<boolean>;
}

let server: MemoryServer | null = null;
let starting: Promise<string> | null = null;

/** True while this process owns the throwaway in-memory server — reported by /healthz. */
export const isMemoryMongo = (): boolean => server !== null;

/**
 * Starts a throwaway MongoDB when `MONGODB_URI` is not configured.
 * Never used in production — Render/Vercel will not have mongodb-memory-server installed.
 */
export const startMemoryMongo = async (dbName = 'oaksphere'): Promise<string> => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('MONGODB_URI is required in production');
  }
  if (server) return server.getUri(dbName);
  if (starting) return starting;

  starting = (async () => {
    let MongoMemoryServer: { create: (opts?: Record<string, unknown>) => Promise<MemoryServer> };
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      ({ MongoMemoryServer } = require('mongodb-memory-server'));
    } catch {
      throw new Error(
        'MONGODB_URI is not set and mongodb-memory-server is not installed.\n' +
          'Either add MONGODB_URI to .env (MongoDB Atlas M0 free) or run: npm install -w @oak/api -D mongodb-memory-server',
      );
    }

    logger.warn('MONGODB_URI not set — starting an in-memory MongoDB (data is discarded on exit).');
    const instance = await MongoMemoryServer.create({
      instance: { dbName, storageEngine: 'wiredTiger' },
    });
    server = instance;
    const uri = instance.getUri(dbName);
    logger.log(`In-memory MongoDB ready at ${uri}`);
    return uri;
  })();

  try {
    return await starting;
  } finally {
    starting = null;
  }
};

export const stopMemoryMongo = async (): Promise<void> => {
  if (!server) return;
  await server.stop();
  server = null;
};
