/**
 * MONGODB_URI sanity checks, run before the value reaches mongoose.
 *
 * A malformed value (a bare database password, for instance) used to be handed straight to mongoose,
 * which retried it ten times over ~25s and then killed the process with a stack trace that never
 * mentioned .env. These checks fail immediately and name the fix instead.
 *
 * No value content is ever included in a message — only its length — because the value is a secret.
 */

export const hasMongoScheme = (value: string): boolean => /^mongodb(\+srv)?:\/\//i.test(value);

/** "42 characters" — safe to print, unlike the value itself. */
export const describeValue = (value: string): string => `${value.length} characters`;

/**
 * True when the URI names a database before the query string, e.g. `...mongodb.net/oaksphere?x=1`.
 * Without one MongoDB silently stores everything in a database called `test`.
 */
export const hasDatabaseName = (value: string): boolean => {
  const authorityAndPath = value.slice(value.indexOf('://') + 3);
  const slash = authorityAndPath.indexOf('/');
  if (slash === -1) return false;
  return Boolean(authorityAndPath.slice(slash + 1).split('?')[0].trim());
};

/**
 * Throws when the value cannot be a MongoDB connection string, so boot fails once, with a message
 * that names .env and the likely mistake, instead of dying inside mongoose's parser.
 */
export const assertMongoUri = (value: string): void => {
  if (hasMongoScheme(value)) return;
  throw new Error(
    `MONGODB_URI is not a MongoDB connection string: it is ${describeValue(value)} and does not start with ` +
      `"mongodb://" or "mongodb+srv://".\n` +
      `  Most often this means only the database password was pasted into the MONGODB_URI line of .env.\n` +
      `  Paste the whole string instead — Atlas → Database → Connect → Connect to your application → Node.js —\n` +
      `  with the database name before the "?" : mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/oaksphere?...\n` +
      `  Then run "npm run db:check" to verify it before restarting the API.`,
  );
};
