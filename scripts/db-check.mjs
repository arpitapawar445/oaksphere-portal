/**
 * Database connection check.
 *
 *   npm run db:check              # uses MONGODB_URI from .env
 *   npm run db:check -- --ephemeral   # spins up a throwaway in-memory MongoDB instead
 *
 * Use this before `npm run seed` to prove an Atlas string is correct: it reports the
 * cluster, the database actually selected, round-trip latency and what is already stored.
 */
import 'dotenv/config';
import mongoose from 'mongoose';

const COLLECTIONS = [
  'jobs',
  'services',
  'industries',
  'faqs',
  'testimonials',
  'insights',
  'leads',
  'employer_enquiries',
  'candidates',
  'contact_messages',
  'applications',
  'users',
  'settings',
  'notifications',
];

const ephemeral = process.argv.includes('--ephemeral');

/** Atlas/SRV failures are almost always one of four things — say which. */
const diagnose = (error) => {
  const message = String(error?.message ?? error);
  if (/authentication failed|bad auth/i.test(message)) {
    return 'Wrong username or password. Re-check the Database Access user in Atlas and URL-encode special characters in the password (@ → %40, # → %23, : → %3A, / → %2F).';
  }
  if (/ECONNREFUSED/i.test(message)) {
    return 'Nothing is listening on that host and port. If the host is 127.0.0.1 you meant to run a local MongoDB (install it, or just leave MONGODB_URI empty for the in-memory fallback).';
  }
  if (/could not connect to any servers|ETIMEDOUT|ENETUNREACH|timed out/i.test(message)) {
    return 'Network blocked. In Atlas → Network Access add your current IP, or 0.0.0.0/0 for a hosted deploy. Corporate VPNs and some ISPs also block port 27017.';
  }
  if (/ENOTFOUND|querySrv/i.test(message)) {
    return 'The cluster hostname did not resolve. Copy the string again from Atlas → Connect → Drivers; the host looks like cluster0.xxxxx.mongodb.net.';
  }
  if (/not authorized/i.test(message)) {
    return 'The user exists but lacks a role on this database. In Atlas → Database Access give the user "Read and write to any database".';
  }
  return 'Full error above. Verify MONGODB_URI in .env has no quotes, no spaces and no placeholder passwords left in it.';
};

const report = async () => {
  const uri = process.env.MONGODB_URI?.trim();
  let memoryServer;

  let target = uri;
  if (!target) {
    if (!ephemeral) {
      console.log('MONGODB_URI is empty in .env — nothing to check.');
      console.log('');
      console.log('  • Paste your MongoDB Atlas connection string into .env, or');
      console.log('  • run `npm run db:check -- --ephemeral` for a throwaway local database.');
      console.log('');
      console.log('With MONGODB_URI empty the API still boots (it auto-starts an in-memory');
      console.log('MongoDB) but everything is discarded the moment the process exits.');
      process.exitCode = 1;
      return;
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({ instance: { dbName: 'oaksphere' } });
    target = memoryServer.getUri('oaksphere');
    console.log('MONGODB_URI is empty — started a throwaway in-memory MongoDB for this check.\n');
  }

  const started = Date.now();
  await mongoose.connect(target, {
    maxPoolSize: Number(process.env.MONGO_MAX_POOL_SIZE ?? 10),
    serverSelectionTimeoutMS: 15000,
  });
  const connectMs = Date.now() - started;

  const db = mongoose.connection.db;
  const admin = db.admin();
  const [ping, build] = await Promise.all([
    admin.command({ ping: 1 }),
    admin.command({ buildInfo: 1 }),
  ]);

  const host = mongoose.connection.host;
  console.log('Connected');
  console.log(`  host        ${host}`);
  console.log(`  database    ${db.databaseName}`);
  console.log(`  server      MongoDB ${build.version}`);
  console.log(`  handshake   ${connectMs} ms`);
  console.log(`  ping        ${ping.ok === 1 ? 'ok' : 'failed'}`);

  if (!ephemeral && !/\.mongodb\.net$/.test(host)) {
    console.log('  note        this is not an Atlas host — fine for local development');
  }
  if (!db.databaseName || db.databaseName === 'test') {
    console.log(
      '  warning     the URI has no database name, so MongoDB fell back to "test".',
    );
    console.log(
      '              Add /oaksphere before the "?" in MONGODB_URI so you can find the data later.',
    );
  }

  console.log('\nContents');
  let total = 0;
  for (const name of COLLECTIONS) {
    const count = await db.collection(name).countDocuments();
    total += count;
    console.log(`  ${name.padEnd(24)} ${String(count).padStart(5)}`);
  }
  if (total === 0) {
    console.log('\nThe database is reachable but empty. Run `npm run seed` to load the content.');
  }

  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    console.log('\nIn-memory database stopped and discarded.');
  }
};

report().catch(async (error) => {
  console.error('\nDatabase check failed');
  console.error(`  ${String(error?.message ?? error)}\n`);
  console.error(`What to do: ${diagnose(error)}`);
  await mongoose.disconnect().catch(() => undefined);
  process.exitCode = 1;
});
