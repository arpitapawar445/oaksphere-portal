import { Connection, Model, connection as defaultConnection } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { ALL_MODELS } from '../models/index';
import { DEFAULT_PUBLIC_SETTINGS } from '../models/setting.model';
import { FAQS, INDUSTRIES, INSIGHTS, JOBS, SERVICES, TESTIMONIALS } from './seed-data';

export interface SeedSummary {
  collection: string;
  count: number;
  action: string;
}

export interface SeedOptions {
  /** Delete existing documents first (destructive — CLI `--reset` only). */
  reset?: boolean;
  /** Suppress console output (used when seeding during boot). */
  quiet?: boolean;
  adminEmail?: string;
  adminPassword?: string;
  connection?: Connection;
}

/**
 * Idempotent: every record is upserted on a natural key, so running it repeatedly
 * (or on every free-tier cold boot) converges instead of duplicating.
 */
export async function runSeed(options: SeedOptions = {}): Promise<SeedSummary[]> {
  const log = options.quiet ? () => undefined : (message: string) => console.log(message);
  const connection = options.connection ?? defaultConnection;

  const models = new Map<string, Model<Record<string, unknown>>>();
  for (const definition of ALL_MODELS) {
    const existing = connection.models[definition.name];
    const model =
      existing ?? connection.model(definition.name, definition.schema);
    models.set(definition.name, model as unknown as Model<Record<string, unknown>>);
  }

  const model = (name: string): Model<Record<string, unknown>> => {
    const found = models.get(name);
    if (!found) throw new Error(`Model ${name} was not registered`);
    return found;
  };

  const results: SeedSummary[] = [];

  const upsertMany = async (
    collection: string,
    keyFields: string[],
    documents: readonly Record<string, unknown>[],
    defaults: Record<string, unknown> = {},
  ): Promise<void> => {
    const target = model(collection);
    if (options.reset) await target.deleteMany({});

    for (const document of documents) {
      const filter = keyFields.reduce<Record<string, unknown>>((acc, field) => {
        acc[field] = document[field];
        return acc;
      }, {});
      await target.updateOne(
        filter,
        { $set: { ...defaults, ...document } },
        { upsert: true, runValidators: true },
      );
    }

    results.push({
      collection,
      count: documents.length,
      action: options.reset ? 'reset + upserted' : 'upserted',
    });
  };

  // Stagger posting dates so "newest first" ordering is deterministic.
  const jobs = JOBS.map((job, index) => ({
    ...job,
    postedAt: new Date(Date.now() - index * 36 * 60 * 60 * 1000),
    salaryCurrency: 'INR',
    salaryPeriod: 'year',
    createdBy: 'seed',
  }));

  await upsertMany('Job', ['slug'], jobs);
  await upsertMany('Service', ['slug'], SERVICES.map((service) => ({ ...service, isActive: true })));
  await upsertMany(
    'Industry',
    ['slug'],
    INDUSTRIES.map((industry) => ({ ...industry, isActive: true })),
  );
  await upsertMany('Faq', ['question'], FAQS.map((faq) => ({ ...faq, isActive: true })));
  await upsertMany(
    'Testimonial',
    ['company', 'authorRole'],
    TESTIMONIALS.map((testimonial) => ({ ...testimonial, isActive: true })),
  );
  await upsertMany(
    'Insight',
    ['slug'],
    INSIGHTS.map((insight, index) => ({
      ...insight,
      isActive: true,
      publishedAt: new Date(Date.now() - index * 6 * 24 * 60 * 60 * 1000),
    })),
  );

  await model('Setting').updateOne(
    { key: 'site' },
    { $set: { key: 'site', ...DEFAULT_PUBLIC_SETTINGS } },
    { upsert: true },
  );
  results.push({
    collection: 'Setting',
    count: 1,
    action: options.reset ? 'reset + upserted' : 'upserted',
  });

  const adminEmail = (
    options.adminEmail ??
    process.env.ADMIN_SEED_EMAIL ??
    'admin@oaksphereconnect.com'
  ).toLowerCase();
  const adminPassword = options.adminPassword ?? process.env.ADMIN_SEED_PASSWORD ?? 'Oaksphere@2026';

  const existingAdmin = await model('User').findOne({ email: adminEmail }).lean();
  if (existingAdmin) {
    results.push({ collection: 'User', count: 1, action: 'skipped (exists)' });
  } else {
    await model('User').create({
      email: adminEmail,
      name: 'OAKsphere Admin',
      role: 'admin',
      isActive: true,
      passwordHash: await bcrypt.hash(adminPassword, 12),
    });
    results.push({ collection: 'User', count: 1, action: 'created' });
  }

  if (!options.quiet) {
    log('\nSeed summary');
    for (const result of results) {
      log(`  • ${result.collection.padEnd(12)} ${String(result.count).padStart(3)}  ${result.action}`);
    }
    log(`\nAdmin login: ${adminEmail}`);
    if (!process.env.ADMIN_SEED_PASSWORD) {
      log('Admin password: Oaksphere@2026 (default — set ADMIN_SEED_PASSWORD to change)');
    }
  }

  return results;
}
