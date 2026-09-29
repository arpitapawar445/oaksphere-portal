import 'reflect-metadata';
import { config as loadEnv } from 'dotenv';
import mongoose from 'mongoose';
import { startMemoryMongo, stopMemoryMongo } from '../database/memory-mongo';
import { runSeed } from './seeder';

// Support both apps/api/.env and the monorepo root .env.
loadEnv({ path: `${process.cwd()}/.env` });
loadEnv({ path: `${process.cwd()}/../../.env` });

const RESET = process.argv.includes('--reset');

async function resolveUri(): Promise<{ uri: string; ephemeral: boolean }> {
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) return { uri, ephemeral: false };
  process.env.NODE_ENV = process.env.NODE_ENV ?? 'development';
  return { uri: await startMemoryMongo(process.env.MONGO_DB_NAME ?? 'oaksphere'), ephemeral: true };
}

async function main(): Promise<void> {
  const { uri, ephemeral } = await resolveUri();
  console.log(
    `→ Seeding ${ephemeral ? 'an in-memory MongoDB' : 'MongoDB'}${RESET ? ' (resetting collections)' : ''}`,
  );

  await mongoose.connect(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 15000 });
  await runSeed({ reset: RESET });
  await mongoose.disconnect();
  await stopMemoryMongo();

  if (ephemeral) {
    console.log('\nNote: an in-memory database was used, so this data has now been discarded.');
    console.log('Set MONGODB_URI in .env (MongoDB Atlas M0 free) to persist the seed.');
    console.log('For a local demo that keeps the data, run the API with SEED_ON_BOOT=true.');
  }
}

main().catch(async (error) => {
  console.error('Seed failed:', error instanceof Error ? error.message : error);
  await mongoose.disconnect().catch(() => undefined);
  await stopMemoryMongo().catch(() => undefined);
  process.exit(1);
});
