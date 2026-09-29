# OAKsphere Portal

A function-first replica of [oaksphereconnect.com](https://oaksphereconnect.com/): the same modules,
form funnels and colour system, but with a **real backend** where the original had none — every form
now persists to MongoDB, triggers notifications and lands in an admin pipeline.

**Stack (locked by the spec):** Next.js 14 (App Router) + NestJS + MongoDB. TypeScript everywhere,
Tailwind with the original OAKsphere tokens, Zod validators shared between the API and the web app.

---

## Why this exists

The original site is a high-trust brochure: eight pages, eight forms, and no API behind any of them
(every submit is a `mailto:`/`wa.me` link plus a toast). This project keeps the same information
architecture and brand, and replaces the dead ends with a working system:

| Funnel | Original | Here |
| --- | --- | --- |
| Quick Inquiry (hiring / job-seeking) | toast only | `POST /api/v1/leads` → MongoDB + admin alert + auto-reply |
| Employer requirement | toast only | `POST /api/v1/employer-enquiries` with status workflow |
| Candidate profile | no upload at all | `POST /api/v1/candidate-applications` (multipart, PDF/DOC/DOCX ≤5MB) |
| Job apply | redirect to a form | `POST /api/v1/applications` with 409 on duplicates |
| Jobs board | six hardcoded cards | filterable, paginated, DB-backed board with per-role pages |
| Stats / testimonials / FAQs / insights | hardcoded in the bundle | editable collections served from the API |
| Contact | toast only | `POST /api/v1/contact-messages` + delivery log |

---

## Layout

```
apps/api          NestJS API — /api/v1, Swagger at /api/docs, health probe at /healthz (live ping, DB host/mode)
apps/web          Next.js 14 site + /admin panel
packages/validators  Shared Zod schemas (client inline errors == server validation)
```

Collections (Mongoose, indexes included): `jobs`, `services`, `industries`, `faqs`, `testimonials`,
`insights`, `candidates`, `employer_enquiries`, `contact_messages`, `applications`, `leads`, `users`,
`settings`, `notifications`.

---

## Quick start

```bash
# 1. install
npm install

# 2. build the shared validators (the API and web both type-check against them)
npm run build:validators

# 3. run the API. With MONGODB_URI unset it boots an in-memory MongoDB and seeds itself.
SEED_ON_BOOT=true npm run dev:api      # → http://localhost:4000/api/v1 (docs at /api/docs)

# 4. run the site in a second terminal
npm run dev:web                        # → http://localhost:3000
```

### Windows: one double-click

Steps 1–4 in one go: double-click **[start.bat](start.bat)**. If no `.env` exists it creates one from
`.env.example` first, then installs the workspace, builds the validators, opens each server in its own console
window, waits until both answer, and opens <http://localhost:3000>. **[stop.bat](stop.bat)** closes them again and
frees ports 3000 and 4000. Both scripts are safe to re-run: they detect an already-installed workspace, an
already-built validators package, and servers already listening on 3000/4000.

Both scripts pin `PORT=4000` for the API before launching it. The API reads `PORT` from the environment
*ahead* of `.env`, so a terminal (or IDE task runner) that exports `PORT=0` would otherwise make it bind a
random port — and every page would look empty. That also is the one gotcha to remember when starting the
servers by hand on Windows.

Admin panel: <http://localhost:3000/admin> · `admin@oaksphereconnect.com` / `Oaksphere@2026`
(override with `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD`).

Press Ctrl-C and the in-memory database is discarded. For a persistent database, set
`MONGODB_URI` in `.env` (see `.env.example`) and run `npm run seed` once — see the next section.

---

## Connect a real database (MongoDB Atlas, from scratch)

MongoDB Compass is not needed; everything here is browser + terminal. Budget ~10 minutes.

1. **Create the cluster.** Sign up at <https://www.mongodb.com/cloud/atlas/register> (no card) and
   choose **M0 Free**, any region close to you. Provider AWS, MongoDB 7.x.
2. **Create a database user.** *Security → Database Access → Add New Database User* → authentication
   **Password** → username `oaksphere_app`, **Autogenerate Secure Password**, role
   *Read and write to any database*. **Copy the password** — Atlas shows it once. Special characters
   (`@ # : /`) must be URL-encoded in the URI: `@` → `%40`, `#` → `%23`, `:` → `%3A`, `/` → `%2F`.
3. **Allow your machine in.** *Security → Network Access → Add IP Address*. Pick **Add Current IP
   Address** for local development. Use `0.0.0.0/0` only for a hosted deploy (Render/Vercel have no
   fixed egress IP on free plans).
4. **Copy the connection string.** *Database → Connect → Drivers → Node.js*. You get
   `mongodb+srv://oaksphere_app:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`.
   **Add the database name** so the data has a home: insert `/oaksphere` before the `?`. Without it
   MongoDB silently uses a database called `test`.
5. **Put the string into `.env`** at the repo root. The easy way is `npm run db:set`: it asks for the
   string with the input hidden, checks the scheme, the hostname's DNS record and the database name,
   inserts `/oaksphere` when it is missing, rewrites only that one line (everything else in the file is left
   alone) and then runs `db:check` for you. `npm install` does not create `.env` — copy `.env.example` first
   if you deleted it.

   Or paste it by hand — no quotes, no spaces around the `=`:

   ```ini
   MONGODB_URI=mongodb+srv://oaksphere_app:YourRealPassword@cluster0.xxxxx.mongodb.net/oaksphere?retryWrites=true&w=majority
   ```

6. **Prove the connection, then seed.**

   ```bash
   npm run db:check    # host, database name, latency, MongoDB version, live document counts
   npm run seed        # idempotent; -- --reset wipes the collections first
   ```

   `db:check` names the cause when it fails — bad password, missing Network Access entry, unresolvable
   cluster host, or a URI with no database name.

7. **Run against it.** `npm run dev:api` now logs `Connecting to MongoDB` instead of the in-memory
   warning (`SEED_ON_BOOT=true` re-seeds on every boot — the upserts are idempotent, so it is safe,
   but the data is then on Atlas and survives restarts either way).

> **Careful:** with `MONGODB_URI` empty, `npm run seed` reports *"Seeding an in-memory MongoDB"* and
then throws the data away when it exits. That is expected — it is the fallback, not persistence.
> The API refuses to fall back in production: a blank `MONGODB_URI` throws at boot there.
>
> **A value that is not a connection string** (only the password, a truncated copy) is handled the same way
> in development: the API logs an ERROR naming the fix and serves from the in-memory fallback instead of
> dying inside mongoose twenty-five seconds later, while production refuses to boot. `npm run db:set` clears
> or repairs such a line for you.

Only the API touches the database. The web app never connects to MongoDB; it talks to the API over
`NEXT_PUBLIC_API_URL`, so Atlas credentials stay on the server (and in the API's Render env vars, never
in Vercel).

### Scripts

| Command | Effect |
| --- | --- |
| `npm run build` | validators → API (`dist/`) → web (`.next/`) |
| `npm run typecheck` | strict type-check across all three workspaces |
| `npm test` | builds validators, then runs the API suites (95 tests) |
| `npm run seed` | idempotent upsert of all content; `-- --reset` wipes first |
| `npm run db:check` | connectivity report (host, db name, version, counts) + Atlas error hints; `-- --ephemeral` self-tests with a throwaway database |
| `npm run db:set` | hidden prompt for the connection string, validates scheme + DNS + database name, writes it into `.env`, then runs `db:check` |
| `npm run dev:api` / `npm run dev:web` | watch-mode dev servers (4000 / 3000) |
| `start.bat` / `stop.bat` | Windows: install + start both servers in their own windows / stop them and free ports 3000 + 4000 |

---

## Brand tokens (§7.1 — locked)

Navy `primary`, amber `cta`, WhatsApp green, Sora display + Inter body, radius `0.75rem`.

The palette lives **once**, as `oklch()` components in `apps/web/app/globals.css`, and is consumed by
`apps/web/tailwind.config.ts` as `oklch(var(--token) / <alpha-value>)` so opacity utilities work:
`bg-primary`, `text-cta`, `bg-gradient-hero`, `shadow-cta`, `bg-whatsapp`, `font-display`.Composition is deliberately *new* (search-first jobs board, live pipeline widget in the hero, bento
service grid, sticky filter bar) while the palette, type pairing and CTA hierarchy stay identical to the
original. Design intent and the remaining free slots are recorded in §7.2 of
`oaksphere-analysis-and-master-prompt.md`.

When the API or its database goes away the site does not fail silently: a sticky banner under the header
reads *Can't reach the OAKsphere server* or *Database reconnecting*, polls `/healthz`, and clears itself
once the probe answers `ok: true` again.

---

## API surface

Base `/api/v1`. Public reads: `GET /jobs`, `/jobs/filters`, `/jobs/stats/pipeline`, `/jobs/:slug`,
`/services(/ :slug)`, `/industries(/ :slug)`, `/faqs`, `/testimonials`, `/insights(/ :slug)`,
`/content/public`, `/settings/public`.

Public writes (5/min/IP): `POST /leads`, `/employer-enquiries`, `/candidate-applications`,
`/applications`, `/contact-messages`, `/uploads/resume`. Errors are uniform:
`400 { errors: [{ path, message }] }`, `409` duplicate, `413` file too large, `429` + `Retry-After`.

Auth: `POST /auth/login` (bcrypt, cost 12) → 8-hour JWT; `GET /auth/me`. Roles are `admin`,
`recruiter` (write the pipeline) and `viewer` (read-only, 403 on every mutation).

Admin: `/admin/overview`, `/admin/jobs`, `/admin/leads`, `/admin/enquiries`, `/admin/applications`,
`/admin/candidates`, `/admin/contact-messages`, `/admin/notifications`, `/admin/resumes/:owner/:id`,
`/admin/settings`, `/admin/users`, plus CRUD for the five CMS collections. Resume downloads also
accept `?token=` **on GET only**, because an `<a>` tag cannot send an Authorization header.

Every write follows the same path: validate with Zod → persist → log a `notifications` record →
fire the admin alert and the applicant auto-reply without blocking the response.

---

## Deploy free (§9)

1. **Atlas M0 free** → set `MONGODB_URI`, whitelist `0.0.0.0/0`, then run `npm run seed` locally once
   (or just deploy with `SEED_ON_BOOT=true`).
2. **Render free web service** → root `apps/api`, build `npm run build:validators && npm run build -w @oak/api`,
   start `node apps/api/dist/main.js`, health check `/healthz`. UptimeRobot pinging `/healthz` every
   5 minutes reduces cold starts.
3. **Vercel Hobby** → root `apps/web`, set `NEXT_PUBLIC_API_URL=https://<api>/api/v1`, then add the
   Vercel URL to `FRONTEND_URL` on the API (CORS).
4. **Cloudinary free** → set `CLOUDINARY_URL`; without it uploads fall back to local disk, which
   free-tier hosts wipe on restart (the API logs a warning at boot).
5. **Email** → Gmail App Password or Brevo/Resend. Until `SMTP_HOST` is set, notifications are logged
   as `skipped` rather than pretending to have been sent — check `/admin/notifications`.

Free-tier realities this code already handles: cold-start messaging in every form
(`AbortController` + "server is waking up"), `maxPoolSize=10` for Atlas M0's 100-connection ceiling,
a text index with a regex fallback so search works before the index finishes building, and
`syncIndexes` on startup in non-production.

---

## Tests

```
npm test     # 95 tests: validator + mongo-uri + health units, 2 e2e suites against mongodb-memory-server
```

Covered: phone normalisation (`+919860500768` canonical form), honeypot, inverted salary bands,
pagination caps, job filtering (city/industry/type/experience-inside-band/salary/keyword/sort),
pagination, closed roles returning 404, duplicate applications returning 409, closed-role applies
returning 400, resume upload happy path, `.exe` rejected with 400, 6MB rejected with 413, missing
resume rejected with 400, repeat candidate submissions collapsing into one CRM record, 401/403 for
each role, an admin viewer unable to mutate anything, status transitions appending an audit note,
resume download redirects, and the 429 write throttle.

## Not built (deliberately out of scope)

Real-time chat, payments, a public candidate login/ATS surface, bulk resume parsing, and the
"OAKsphere Platform 2026" product itself — the teaser collects early-access leads only, as on the
original site.
