#!/usr/bin/env node
/**
 * npm run db:set — put a verified MongoDB connection string into .env.
 *
 * Written because the two ways this can go wrong both produce confusing failures:
 *   1. pasting only the database password -> mongoose: "Invalid scheme", after 10 retries and a stack trace;
 *   2. pasting a host that does not exist  -> "querySrv ENOTFOUND" 25 seconds later.
 *
 * So the value is checked — scheme, credentials, DNS, database name — *before* anything is written,
 * and an existing unusable value is cleared so the API can still boot on the in-memory fallback.
 * The value is never printed back; only its length, host and database name are.
 *
 * Usage:
 *   npm run db:set                       interactive, input hidden
 *   npm run db:set -- --uri "<string>"   non-interactive (lands in shell history — prefer the prompt)
 *   npm run db:set -- --clear            drop MONGODB_URI so the API boots without a database
 *   npm run db:set -- --skip-dns         skip the DNS check
 *   npm run db:set -- --env <path>       target file (default: .env)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { promises as dns } from 'node:dns';

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? null : args[i + 1];
};
const has = (name) => args.includes(name);

const envPath = resolve(process.cwd(), flag('--env') ?? '.env');
const examplePath = resolve(process.cwd(), '.env.example');
const skipDns = has('--skip-dns');
const databaseName = 'oaksphere';

const fail = (message, hint) => {
  console.error(`\n  ${message}`);
  if (hint) console.error(`  ${hint}`);
  console.error('');
  process.exit(1);
};

const readEnv = () => {
  if (!existsSync(envPath)) {
    if (!existsSync(examplePath)) fail(`No ${envPath} and no .env.example to copy from.`);
    writeFileSync(envPath, readFileSync(examplePath, 'utf8'), 'utf8');
    console.log(`  Created ${envPath} from .env.example`);
  }
  return readFileSync(envPath, 'utf8');
};

/** Replace only the MONGODB_URI line; the rest of the file is preserved byte for byte. */
const writeUri = (text, value) => {
  const crlf = text.includes('\r\n');
  const lines = text.split(/\r?\n/);
  const line = 'MONGODB_URI=' + value;
  const index = lines.findIndex((entry) => /^MONGODB_URI\s*=/.test(entry));
  if (index === -1) lines.push(line);
  else lines[index] = line;
  writeFileSync(envPath, lines.join(crlf ? '\r\n' : '\n'), 'utf8');
};

const currentUri = (text) => {
  const found = text.split(/\r?\n/).find((entry) => /^MONGODB_URI\s*=/.test(entry));
  return found ? found.replace(/^MONGODB_URI\s*=\s*/, '').trim() : '';
};

const isConnectionUri = (value) => /^mongodb(\+srv)?:\/\//i.test(value);

const parseUri = (value) => {
  const match = value.match(/^mongodb(\+srv)?:\/\/(?:[^@/]*@)?([^/?]+)(?:\/([^?]*))?/i);
  if (!match) return null;
  const scheme = match[1] ? 'mongodb+srv://' : 'mongodb://';
  const [hostPart] = match[2].split('@');
  const host = hostPart.replace(/:\d+$/, '');
  const userinfo = value.slice(value.indexOf('://') + 3).split('@')[0];
  const user = userinfo.includes(':') ? userinfo.slice(0, userinfo.indexOf(':')) : userinfo;
  return { scheme, host, user, hasPort: /:\d+$/.test(match[2]), db: (match[3] ?? '').trim() };
};

/** Reads a secret from the terminal without echoing it (masks as *). */
const promptHidden = (question) =>
  new Promise((resolvePrompt, rejectPrompt) => {
    if (!process.stdin.isTTY) {
      let data = '';
      process.stdin.setEncoding('utf8');
      process.stdin.on('data', (chunk) => (data += chunk));
      process.stdin.on('end', () => resolvePrompt(data.trim()));
      return;
    }
    const stdin = process.stdin;
    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.setEncoding('utf8');
    stdin.resume();
    let value = '';
    const finish = (handler) => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener('data', onData);
      process.stdout.write('\n');
      handler();
    };
    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n') return finish(() => resolvePrompt(value));
        if (char === '\u0003') return finish(() => rejectPrompt(new Error('cancelled')));
        if (char === '\u007f' || char === '\b') {
          value = value.slice(0, -1);
          process.stdout.write('\b \b');
          continue;
        }
        value += char;
        process.stdout.write('*');
      }
    };
    stdin.on('data', onData);
  });

const checkDns = async (scheme, host) => {
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host === 'localhost' || host === '::1') return 'local';
  try {
    if (scheme === 'mongodb+srv://') {
      const records = await dns.resolveSrv(`_mongodb._tcp.${host}`);
      return records.length ? `SRV, ${records.length} record(s)` : 'SRV, 0 records';
    }
    const v4 = await dns.resolve4(host);
    return `A, ${v4.length} address(es)`;
  } catch (error) {
    const code = error?.code ?? '';
    if (['ENOTFOUND', 'ENODATA', 'ESERVFAIL'].includes(code)) return null;
    return `unchecked (${code || 'lookup failed'})`;
  }
};

const main = async () => {
  let text = readEnv();
  const existing = currentUri(text);

  if (has('--clear')) {
    writeUri(text, '');
    console.log(`\n  Cleared MONGODB_URI in ${envPath}.`);
    console.log('  The API will now boot an in-memory MongoDB (data is discarded on exit).\n');
  } else if (existing && !isConnectionUri(existing)) {
    // Self-heal: an unusable value keeps the API from booting at all, so clear it and say so.
    writeUri(text, '');
    text = readEnv();
    console.log(
      `\n  The value already in MONGODB_URI is ${existing.length} characters and is not a connection` +
        ' string,\n  so it cannot be used. Cleared it — the API can boot on the in-memory fallback again.',
    );
  }

  if (has('--clear')) process.exit(0);

  let uri = flag('--uri');
  if (!uri) {
    if (!process.stdin.isTTY) {
      uri = await promptHidden('').catch(() => '');
    } else {
      uri = await promptHidden('\n  Paste the MongoDB connection string (hidden): ').catch(() => '');
      if (!uri) {
        console.log('\n  Nothing entered. MONGODB_URI left as is.\n');
        process.exit(0);
      }
    }
  }

  if (!uri) {
    console.log('\n  Nothing entered. MONGODB_URI left as is.\n');
    process.exit(0);
  }

  if (!isConnectionUri(uri)) {
    fail(
      `That is ${uri.length} characters and does not start with mongodb:// or mongodb+srv:// — it looks like a ` +
        'password,\n  not the whole connection string.',
      'Copy it in full: Atlas → Database → Connect → Connect to your application → Node.js.',
    );
  }

  const parsed = parseUri(uri);
  if (!parsed) fail('Could not read the host out of that connection string.');

  if (!parsed.user) {
    fail('The connection string has no username before the @.', 'Re-copy it from Atlas → Connect → Drivers.');
  }

  let printed = uri;
  if (!parsed.db) {
    // Insert the database name before the query string — MongoDB otherwise uses a database called "test".
    // Search from after the userinfo so an unencoded character in the password cannot confuse us.
    const authorityAt = uri.indexOf('://') + 3;
    const rest = uri.slice(authorityAt);
    const pathAt = rest.indexOf('/', rest.lastIndexOf('@') + 1);
    if (pathAt === -1) {
      uri = `${uri}/${databaseName}`;
    } else {
      const remainder = rest.slice(pathAt + 1);
      const query = remainder.startsWith('?') ? remainder : remainder ? `?${remainder}` : '';
      uri = `${uri.slice(0, authorityAt + pathAt)}/${databaseName}${query}`;
    }
    printed = uri;
    console.log(`\n  No database name in the string — added "${databaseName}" before the query string.`);
  }

  const dnsResult = skipDns ? 'skipped' : await checkDns(parsed.scheme, parsed.host);
  if (dnsResult === null) {
    fail(
      `The cluster hostname ${parsed.host} does not exist in DNS, so this string will never connect.`,
      'Re-copy the string from Atlas → Database → Connect (or create the cluster first — it does not exist yet).',
    );
  }

  console.log('\n  Verified connection string');
  console.log(`    scheme    ${parsed.scheme}`);
  console.log(`    user      ${parsed.user}`);
  console.log(`    host      ${parsed.host}   (dns: ${dnsResult})`);
  console.log(`    database  ${parsed.db || databaseName}`);
  const password = parseUri(printed)?.user ? printed.slice(printed.indexOf('://') + 3).split('@')[0] : '';
  const passwordText = password.includes(':') ? password.slice(password.indexOf(':') + 1) : '';
  const needsEncoding = /[@#:/]/.test(passwordText);
  console.log(`    password  ${passwordText.length} characters${needsEncoding ? '   [contains @ # : / — must be URL-encoded]' : ''}`);

  text = readEnv();
  writeUri(text, uri);
  console.log(`\n  Wrote MONGODB_URI to ${envPath} (the rest of the file is untouched).\n`);

  const check = spawnSync(process.execPath, [resolve(process.cwd(), 'scripts/db-check.mjs')], {
    stdio: 'inherit',
    env: { ...process.env, MONGODB_URI: uri },
  });
  if (check.status !== 0) {
    console.error(
      '  The value is written but the database did not answer. Fix the message above and run: npm run db:check\n',
    );
    process.exit(1);
  }
  console.log('\n  Next: npm run seed   (loads the content), then restart the API.\n');
};

main().catch((error) => fail(error?.message ?? String(error)));
