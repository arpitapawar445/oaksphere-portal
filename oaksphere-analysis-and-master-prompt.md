# OAKsphereConnect.com — Thorough Website Analysis + Master Replica Prompt
**Source:** https://oaksphereconnect.com/
**Analyzed:** 2026-09-28 (live render via browser + route crawl `/#/` to `/#/contact`)
**Goal:** Function-first replica — SAME modules/dataflows as OAKsphere, SAME colour system as original, but fresh layout allowed. Priority = bulletproof backend + MongoDB. **Tech locked: Next.js 14+ + NestJS + MongoDB Atlas M0 (see §6). Colours locked: keep original palette (§7).**

> **How to use this file:** Sections 1-5 = factual analysis of original (keep). Section 7 = empty slot for YOUR new design. Section 8 = copy-paste master prompt (backend-heavy). Section 9 = 100% free hosting map.

---

## 1. What is the point of this website?

**OAKsphere is India's 360° Recruitment Ecosystem / staffing agency lead-gen + two-sided marketplace (no login, no real ATS yet).**

Core business model in one sentence:

> Convince **Employers** to submit hiring requirements + convince **Candidates** to submit profiles/resumes → human recruiters close the loop via **Phone / Email / WhatsApp** within 1 business hour.

It is NOT a functional job portal yet (no auth, no apply-tracking, no payments). It is a **high-trust brochure + lead funnel**:

1. **Employer funnel:** `Hire Talent` CTA → `/#/employers` form (Company, Contact, Email, Phone, Job Title, Openings, Message) → `Send Requirement` → toast + WhatsApp/call follow-up. Also homepage `Quick Inquiry > I'm Hiring` tab (Company, Name, Phone, Email, Role, Openings, Brief).
2. **Candidate funnel:** `Find Jobs / Submit Resume` CTA → `/#/candidates` form (Name, Phone, Email, Preferred Role, Experience, Skills, Message + Resume via WhatsApp/email) → `Submit Details` + `Browse Jobs` (`/#/jobs`) + `WhatsApp Job Updates`.
3. **Trust engine:** stats, client logos, testimonials, case study, 5-step process, replacement guarantee, verification claims, FAQ, Insights.
4. **Teaser for future SaaS:** `OAKsphere Platform · Coming 2026` — AI-native hiring OS (AI matching, WhatsApp bot, JD generator, 1-click BGV, analytics, ATS+CRM). Currently just `Request Early Access` → contact form. No product behind it.
5. **Contact hub:** `+91 98605 00768`, `contact@oaksphereconnect.com`, `wa.me/919860500768`, Pan-India 25+ cities, socials (LinkedIn `company/126744073`, Instagram `oaksphere.in`, Facebook `oaksphere.in`, X `oakspherein`, YouTube `@oaksphere`).

Taglines used everywhere:
- `Connecting talent. Building teams. Powering growth.`
- `India's Trusted Recruitment Partner for Fast-Growing Companies`
- `Strength of an OAK. Reach of a sphere.`

KPIs they advertise (use same numbers in replica or make CMS-editable):
- `8,500+ Active candidates`, `320+ Roles closed (4 years)`, `85+ Hiring partners`, `18 Cities served`, `21 days Avg. time-to-hire`, `25+ cities`, `10,000+ candidate network`, `shortlists in 48 hours`, `120 roles in 21 days / 94% joining ratio / 3 cities` case study.

---

## 2. Tech fingerprint of original (observed, not guessed)

| Layer | Observation |
|---|---|
| Hosting | `Server: LiteSpeed`, `platform: hostinger`, `panel: hpanel`, `Cache-Control: public, max-age=3600` |
| Frontend | React 18+ SPA built with Vite (`/assets/index-Dcn3pDz4.js` ~546KB, `/assets/index-DxMsbFFH.css`). HashRouter (`#/`, `#/services`, `#/industries`, `#/jobs`, `#/employers`, `#/candidates`, `#/about`, `#/contact`). Evidence: `Symbol.for("react.transitional.element")`, `modulepreload` polyfill in bundle. |
| UI kit | Tailwind-style utility classes (`flex h-10 w-full rounded-lg border...`), shadcn-style `label`, `input`, Sonner toaster (`[data-sonner-toaster]` CSS injected). Fonts: `Sora (700/800 headings)` + `Inter (body)` via Google Fonts. |
| Images | `/assets/oaksphere-mark-*.png` (logo), `/assets/hero-bg-*.jpg` (hero bg), `/favicon.png` |
| Backend / DB | **None detected.** No XHR/fetch calls in network log. All forms are `mailto:` / `tel:` / `wa.me` + front-end `Send` buttons with toast. No auth, no API. This is why replica needs a real backend. |
| SEO weakness | Single `index.html` with one title/meta, content rendered client-side → poor crawlability. Replica should fix with SSR only if SEO matters, otherwise CSR is fine for MVP. |
| Routing | Hash routing means every “page” is same HTML file. Direct `/services` would 404; only `/#/services` works. Replica should use real routes (`/services`) with redirects from hash for compatibility. |

---

## 3. Global layout — how everything is placed (FUNCTIONAL map, not visual spec)

> NOTE: Layout below describes INFORMATION ARCHITECTURE to replicate. Do NOT copy visual styling — new UI goes in §7.

```
┌ Header ───────────────────────────┐
│ Logo -> / | Home Services Industries Jobs Employers Candidates About Contact | [Hire Talent][Find Jobs] │
├───────────────────────────────────┤
│ PAGE BODY (per route, see §4)     │
├───────────────────────────────────┤
│ CTA band: Hire Talent / Submit Resume / WhatsApp Us │
├───────────────────────────────────┤
│ Footer: Brand+contact | SERVICES | INDUSTRIES | CITIES | socials | © + Privacy Terms │
└───────────────────────────────────┘
+ Floating WhatsApp bubble (wa.me link with prefill)
+ Consultation modal (Name*,Phone*,Email*,Company,Need → Request Callback)
+ Toasts on form submit
```

Functional requirements (not styling):
- Header must persist nav + 2 CTAs on all pages, mobile drawer.
- Footer links: services → `/services`, industries → `/industries`, cities → `/contact?city=X`.
- Every page must expose at least one lead entry point (form or WhatsApp).
- Contact constants (store as DB `settings`, not hardcoded):
  - Phone `+91 98605 00768` (`tel:+919860500768`)
  - WhatsApp `https://wa.me/919860500768`
  - Email `contact@oaksphereconnect.com`
  - Coverage `India · Pan-India Hiring Network · 25+ cities`

---

## 4. All modules — what they are, how they work, where placed

### HOME `/` (functional order, restyle freely)

**4.1 Hero**
- Function: value prop + 2-way split (Employer vs Candidate).
- Data: static copy (IT,BPO,BFSI,Healthcare,Logistics,Retail,Manufacturing). CTAs → `/employers`, `/candidates`.

**4.2 LIVE HIRING PIPELINE widget**
- Original: **mock/static** (3 cards: Sr React/Bengaluru/96%, Support/Pune/91%, BFSI Branch/Mumbai/88% + counters 284/62/18 + 21-day TAT).
- Replica rule: MUST be dynamic — `GET /jobs?limit=3` + `GET /stats/pipeline` (counts from `applications`).

**4.3 Stats band**
- 5 numbers: `8,500+ / 320+ / 85+ / 18 / 21 days`. Replica: read from `settings.stats` (admin-editable), not hardcoded.

**4.4 Logo marquee**
- 12 names (HDFC, ICICI, TCS, Infosys, Reliance, Flipkart, Amazon, Swiggy, Zomato, Paytm, PhonePe, Razorpay) + `+200 more`. Replica: `clients` collection (optional v2).

**4.5 For Employers (6 services)**
- Permanent, Bulk, Contract, Payroll, Executive, Campus → link to `/services`. Replica: fetch from `services` collection.

**4.6 For Candidates (4 helpers)**
- Upload Resume, Search Jobs, WhatsApp alerts, Career Support → `/candidates`, `/jobs`.

**4.7 Industries grid (8 tiles + counts)**
- BPO 3200+, IT 4800+, BFSI 1650+, Healthcare 1140+, Logistics 2200+, Retail 1560+, Manufacturing 1980+, Hospitality 920+. Replica: `industries` collection; counts = manual field OR live `jobs.count`.

**4.8 Process 01-05**
- Requirement → Sourcing (10k+) → Screening → Interviews → Offer/Joining. Static, CMS-editable.

**4.9 Why OAKsphere (6 USPs)**
- 21-day TAT, 100% verified, 50+ sectors, WhatsApp-first, 25+ cities, transparent reporting.

**4.10 Quick Inquiry (dual-tab form)**
- Tabs `[I'm Hiring | I'm Job-Seeking]`. Hiring: company,name,phone,email,role,openings,brief. Seeking: name,phone,email,role,experience,skills,message.
- Original: toast only. Replica: `POST /api/v1/leads` → MongoDB + notifications. This is the #1 backend test case.

**4.11 Testimonials + Case Study**
- 3 quotes + metrics `120 / 21 / 3 / 94%`. Replica: `testimonials` collection.

**4.12 Platform teaser (Coming 2026, 6 Beta)**
- AI Matching, WhatsApp Bot, JD Generator, 1-Click BGV, Analytics, ATS+CRM + `[Request Early Access]` → `POST /leads {type:early-access}`.

**4.13 FAQ (8 accordion)**
- 48hr shortlist, 21-day TAT, no candidate fees, verification, replacement guarantee, cities, bulk 100+, how to start. Replica: `faqs` collection (admin CRUD).

**4.14 Urgent strip + 4.15 Insights (3 cards) + 4.16 Final CTA + Consultation modal**
- Insights: static in original → `insights` collection in replica.

### SERVICES `/services` — 9 items
Permanent, Contract, Bulk (100+), Campus (Tier-1/2/3), Executive (CXO), Payroll, Remote, Gig, Walk-in Drives. Original has NO detail pages — replica MUST add `/services/:slug` (overview, deliverables, SLA, FAQs, enquiry button).

### INDUSTRIES `/industries` — 12 items
IT, BPO, BFSI, Healthcare, Pharma, Logistics, Retail, Manufacturing, Aviation, Hospitality, Sales & Marketing, EdTech. Replica MUST add `/industries/:slug` (roles, skills, sample jobs via `GET /jobs?industry=X`).

### JOBS `/jobs` — core backend module
- Seed 6 jobs: React 18-28LPA Bengaluru 4-7y, Support Lead 7-10 Pune 3-5y, Branch Mgr 12-18 Mumbai 6-10y, Staff Nurse 4-6 Delhi 2-5y, Warehouse 3.5-5 Hyderabad 2-4y, QA Eng 6-9 Chennai 3-6y.
- Original: static. Replica: full CRUD + filters (`q,city,industry,exp,salaryMin,type,page,sort`) + `/jobs/:slug` + `POST /applications` multipart.

### EMPLOYERS `/employers` — checklist + form (company,contact,email,phone,jobTitle,openings,message) → `POST /employer-enquiries`.

### CANDIDATES `/candidates` — form (name,phone,email,role,experience,skills,message,resume upload) → `POST /candidate-applications`. Original had NO upload — replica MUST add it (pdf/doc/docx ≤5MB).

### ABOUT `/about` — story + mission + 3 values (static, CMS-editable).

### CONTACT `/contact` — info cards + form (name,phone,email,company,subject,message) → `POST /contact-messages` + socials.

---

## 5. Forms inventory (every form → MongoDB + API — backend acceptance core)

| Form | Fields | Original | Replica endpoint |
|---|---|---|---|
| Quick Inquiry Hiring | company, name, phone, email, role, openings, brief | toast only | `POST /api/v1/leads` {type:`employer`} |
| Quick Inquiry Seeking | name, phone, email, role, experience, skills, message | toast only | `POST /api/v1/leads` {type:`candidate`} |
| Consultation modal | name*, phone*, email*, company, need | toast/close | `POST /api/v1/leads` {source:`modal`} |
| Employers page | company, contactName, email, phone, jobTitle, openings, message | toast | `POST /api/v1/employer-enquiries` |
| Candidates page | fullName, phone, email, preferredRole, experience, skills, message, resumeFile* (NEW) | toast+WA | `POST /api/v1/candidate-applications` (multipart) |
| Contact page | name, phone, email, company, subject, message | toast | `POST /api/v1/contact-messages` |
| Job Apply | name, phone, email, resume, coverNote, jobId | → candidates form | `POST /api/v1/applications` (multipart) |
| Early Access | name, email, company, interest | → contact | `POST /api/v1/leads` {type:`early-access`} |

Backend validation (mandatory, test all): phone Indian 10-digit (`^\+?91?[\s-]?\d{10}$`), email RFC, required *, resume mime `pdf/msword/docx` ≤5MB, honeypot field, rate-limit 5/min/IP, sanitize strings, return `{ok:true,id}` + proper 400/409/429 errors.

---

## 6. Recommended tech stack for replica (MongoDB constraint, FREE-tier optimized)

**LOCKED: TypeScript everywhere — Next.js 14+ App Router (frontend) + NestJS (backend) + MongoDB Atlas M0. Colours: keep original OAKsphere system (§7).**

| Choice | Pick | Why |
|---|---|---|
| Frontend language | **TypeScript + React** | Type safety for filters/forms. Plain JS rejected for ATS logic. |
| Frontend framework | **Next.js 14+ (App Router) — LOCKED** | SSR/SSG for `/jobs` SEO, real routes `/services` + redirect `/#/services`. Vite allowed only for local preview, production = Next.js. |
| Styling/UI | **Tailwind CSS + shadcn/ui + lucide-react — SAME COLOURS as original (§7), NEW layout allowed** | Keep tokens below 1:1. You may reorder sections / try new hero / cards, but do NOT invent a new palette. |
| Backend language | **TypeScript (Node.js 20 LTS) — LOCKED** | Single language, shared Zod schemas. |
| Backend framework | **NestJS — LOCKED (Express allowed only for minimal free cold-start fallback, same API contract)** | Validation pipes, file upload, Swagger, modules = JobsModule, LeadsModule, ApplicationsModule. |
| Database | **MongoDB Atlas M0 FREE (512MB) + Mongoose** | Required. Add text indexes + unique slug index. Use transactions for `applications` creation. |
| File storage (FREE) | **Cloudinary Free (25GB) preferred OR Supabase Storage Free (1GB) OR local `/uploads` fallback** | Never store binary in Mongo. Store `resumeUrl + mime + size`. See §9 for limits. |
| Auth/Admin | **Self-rolled JWT + bcrypt + RBAC `admin/recruiter/viewer`** | Zero-cost. No Auth0/Clerk paid tier needed. |
| Notifications (FREE) | **wa.me deep links (free, no API) + Gmail SMTP / Brevo Free / Resend Free + WhatsApp Cloud API free tier** | Every lead MUST trigger: save DB → admin email → applicant auto-reply. Log in `notifications` collection. See §9. |
| Search | **MongoDB text index + aggregation** | No Algolia/Meili paid service needed at this scale. |
| Validation/Quality | **Zod shared, Jest+Supertest, Playwright smoke, ESLint/Prettier** | Backend tests are graded more than pixel tests. |

**Repo shape:**
```
/apps/web (Next.js or Vite) — public + /admin
/apps/api (NestJS/Express) — /api/v1 + Swagger
/packages/validators — shared Zod
```

**MongoDB collections (Mongoose — design for correctness):**
```js
jobs {slug:unique, title, companyType, city:index, industry:index, employmentType, experienceMin/Max, salaryMin/Max/currency:INR, description, skills[], openings, status:published/draft/closed, postedAt, text index(title+description+skills)}
services {slug:unique, title, shortDesc, longDesc, icon, audience, order}
industries {slug:unique, title, desc, jobCount, icon, order}
faqs {question, answer, audience:employer/candidate/all, order, isActive}
testimonials {quote, authorRole, company, rating, order, isActive}
insights {slug:unique, title, tag, excerpt, body, readMinutes, coverUrl, publishedAt}
candidates {name, phone:index, email:index, preferredRole, experience, skills[], message, resumeUrl, resumeMime, source, status:new/contacted/shortlisted/placed/rejected, createdAt}
employer_enquiries {company, contactName, email, phone, jobTitle, openings, message, status:new/contacted/qualified/closed, assignedTo, createdAt}
applications {jobId:ref jobs, name, phone, email, resumeUrl, coverNote, status:applied/screening/interview/offered/hired/rejected, unique compound (jobId+email or phone) to prevent dupes}
contact_messages {name, phone, email, company, subject, message, status:new/read/replied}
leads {type:employer/candidate/modal/early-access, payload:Mixed, source, status, createdAt}
users {email:unique, passwordHash(bcrypt12), role:admin/recruiter/viewer, isActive}
settings {sitePhone, whatsapp, email, stats{...}, socials{...}} // single doc
notifications {channel:email/whatsapp, to, template, refType+refId, status:sent/failed, error, createdAt}
```

**Indexes (must implement):** `jobs.slug unique`, `jobs text`, `jobs city+industry+status`, `applications jobId+email unique`, `candidates phone`, `users email unique`.

**REST API (`/api/v1`):**
- `GET /jobs?q=&city=&industry=&exp=&salaryMin=&type=&page=&limit=&sort=` (paginated `{data,total,page,totalPages}`) · `GET /jobs/:slug` · `POST /jobs` (admin) · `PATCH /jobs/:id` · `DELETE /jobs/:id` (soft → status closed)
- `GET /services`, `GET /services/:slug`, same pattern `/industries`, `/insights`, `/faqs`, `/testimonials`, `GET /settings/public`
- `POST /employer-enquiries`, `POST /candidate-applications` (multipart resume), `POST /applications` (multipart, check job published + dedupe), `POST /contact-messages`, `POST /leads`, `POST /uploads/resume` (returns URL)
- `POST /auth/login` (bcrypt + JWT 8h) · `GET /auth/me` · `GET /admin/overview` (counts) · `GET/PATCH /admin/enquiries`, `/admin/applications`, `/admin/candidates`, CRUD `/admin/jobs|services|industries|faqs|insights`
- All POST: Zod validate → save → fire notification service (non-blocking) → `{ok:true,id}`. Errors: `400 validation {errors[]}`, `409 duplicate`, `429 rate-limit`, `413 file-too-large`.

---

## 7. ⭐ UI SPEC — KEEP ORIGINAL COLOURS, NEW LAYOUT ALLOWED

> **Rule: Backend + DB behavior frozen (§4-6). Colours/fonts frozen below (extracted from live `/assets/index-DxMsbFFH.css`). Layout/composition is free — you may try a new interface, hero arrangement, card grid, but MUST reuse the same tokens so brand stays OAKsphere.**

### 7.1 Locked design tokens (copy into `tailwind.config` / CSS vars — DO NOT change)
```css
:root{
  --radius:.75rem;
  --background:oklch(100% 0 0);           /* white */
  --foreground:oklch(18% .03 255);        /* deep navy ink text */
  --card:oklch(100% 0 0);
  --primary:oklch(27% .08 255);           /* navy #0d2030 approx */
  --primary-deep:oklch(20% .06 258);
  --primary-foreground:oklch(98.5% 0 0);
  --secondary:oklch(96.5% .01 250);       /* light gray sections */
  --muted:oklch(96.5% .01 250);
  --muted-foreground:oklch(50% .02 255);
  --accent:oklch(95% .03 230);
  --cta:oklch(70% .19 45);                /* amber/orange CTA */
  --cta-foreground:oklch(99% 0 0);
  --ring:oklch(70% .19 45);
  --success:oklch(65% .17 155);           /* + WhatsApp #25D366, hover #1da851 */
  --border:oklch(92% .01 250);
  --input:oklch(92% .01 250);
  --gradient-hero:linear-gradient(135deg, oklch(18% .06 255) 0%, oklch(24% .08 250) 60%, oklch(28% .1 240) 100%);
  --gradient-cta:linear-gradient(135deg, oklch(72% .18 50), oklch(66% .2 35));
  --gradient-success:linear-gradient(135deg, oklch(70% .17 155), oklch(60% .18 160));
  --font-display:"Sora","Inter",system-ui,sans-serif;  /* headings */
  --font-sans:"Inter",system-ui,sans-serif;             /* body */
}
```
- Tailwind mapping: `bg-background, text-foreground, bg-primary/text-primary-foreground, bg-cta/text-cta-foreground shadow-cta, bg-success, bg-muted, border-border, font-display`.
- Buttons: primary navy solid (`bg-primary`), CTA amber gradient (`bg-gradient-cta + shadow-cta`, hover `#EF9F27` tint), WhatsApp green (`bg-[#25D366]` hover `#1da851`).
- Cards: `rounded-[var(--radius)] (.75rem, xl/2xl allowed), border-border, shadow-soft/card, hover -translate-y-1 + shadow-card-hover`.
- Hero: dark navy `gradient-hero` + white text + bg image overlay (reuse concept, new image allowed).
- Sections alternate: white / `bg-secondary/muted` light gray. Footer: `bg-[#0d2030]` / `primary-deep` with white text (observed class).
- Radius/shadows: `--shadow-soft, --shadow-card, --shadow-elegant:0 20px 60px -20px primary`, `--shadow-cta:0 14px 30px -10px cta`.

### 7.2 What you MAY redesign (new interface slot)

> **FILLED — as built** (colours unchanged; composition decided during the build and verified in a browser at 1440px and mobile widths).

```text
NEW LAYOUT BRIEF (colours above are locked, compose freely):
- Hero concept: dark navy gradient hero, SPLIT into a copy column (headline -> dual CTA ->
  tap-to-call / WhatsApp / "no candidate fees" row) and a live hiring-pipeline card. The stats band
  is a full-width strip pinned to the bottom edge of the hero, not a separate section.
- Homepage section order (all §4 functions kept, reordered for momentum):
  Hero+pipeline -> stats strip -> logo marquee -> employer services -> candidate helpers ->
  industries -> process 01-05 -> USPs -> Quick Inquiry -> testimonials -> case study ->
  platform teaser + early access -> FAQ -> insights -> urgent strip + final dual CTA
  (the two closing CTAs sit side by side: amber "post a requirement", navy "submit resume").
- Card style: keep .75rem radius + border + soft shadow; icon in a tinted square (accent tint for
  services, primary for candidate helpers), hover = -translate-y-1 + shadow-card-hover.
- Header: sticky, blurred, with the motto under the wordmark; nav collapses to a full-width drawer
  that also carries the two CTAs and the callback button.
- Footer: 5-column navy-deep grid (brand+contact / services / industries / 12 city links that deep-link
  to /contact?city=X / socials), plus a "Team login" entry point.
- Extra: sticky jobs filter bar (search + 5 selects + sort + clear), mobile sticky action bar
  (call / WhatsApp / jobs), floating WhatsApp bubble, consultation modal, legacy #/x -> /x redirect,
  /admin panel (overview, pipeline, inbox, CMS, settings, team roles) in the same tokens.
```
- Brand tokens come from one place: `apps/web/app/globals.css` -> `apps/web/tailwind.config.ts`.

### 7.3 UX constraints (keep even with new layout)
1. All 8 page-types reachable in ≤2 clicks from header.
2. Every page has ≥1 lead entry (form or WhatsApp link).
3. Jobs board MUST have: search input, city dropdown, industry dropdown, sort, empty-state → Submit Resume.
4. Forms MUST show inline errors + success toast + prevent double-submit.
5. Mobile: tap-to-call/WhatsApp, full-width forms, no horizontal scroll.
6. Accessibility minimum: labels on inputs, alt text, contrast AA, keyboard-focusable accordion/modal.

### 7.4 What NOT to change
- Do NOT replace palette (no indigo/purple/green rebrand), do NOT swap Sora+Inter, do NOT drop WhatsApp green. Graded on: working backend + same brand colours + clean NEW composition.

---

## 8. MASTER PROMPT — copy-paste to build (BACKEND-FIRST, SAME COLOURS)

> Paste everything below into your AI builder / dev team. Colours locked, layout from §7.2.

```markdown
# MASTER BUILD PROMPT — Recruitment Portal (OAKsphere-functional, SAME COLOURS, NEW LAYOUT) — Next.js + NestJS + MongoDB Free Tier

## 0. Objective (function first, brand colours kept)
Build a production-ready recruitment portal with SAME modules/dataflows as https://oaksphereconnect.com/ and SAME colour system (navy + amber CTA + WhatsApp green, Sora+Inter), but fresh layout/composition allowed. Two funnels: Employers → hiring enquiries; Candidates → jobs + applications. Contacts: +91 98605 00768, wa.me/919860500768, contact@oaksphereconnect.com. Priority: (1) MongoDB + API correctness, (2) jobs filtering + uploads + admin, (3) clean responsive UI in brand colours. No lorem ipsum — seed real data from §4.

## 1. Tech stack (locked, free-tier)
- Frontend: Next.js 14 App Router + TypeScript + Tailwind + shadcn/ui + lucide-react. Tokens from §7.1 MUST be used verbatim (primary oklch 27% .08 255 / #0d2030, cta oklch 70% .19 45, success + #25D366, Sora display + Inter body, radius .75rem, gradient-hero/cta). Real routes: /, /services, /services/[slug], /industries, /industries/[slug], /jobs, /jobs/[slug], /employers, /candidates, /about, /contact, /admin/*. Redirect #/x → /x.
- Backend: NestJS + TypeScript Node 20 + Mongoose (MongoDB Atlas M0 FREE). REST /api/v1 + Swagger at /api/docs. Shared Zod validators. Helmet+CORS+rate-limit (5/min/IP on POST) + honeypot.
- DB: MongoDB Atlas FREE. Collections + indexes exactly as spec §6 (jobs, services×9, industries×12, faqs×8, testimonials×3, insights×3, candidates, employer_enquiries, applications with jobId+email unique, contact_messages, leads, users, settings, notifications). Seed script `npm run seed` reproduces all.
- Uploads FREE: Cloudinary free tier (or Supabase Storage free, fallback local /uploads). Accept pdf/doc/docx ≤5MB, store URL only, serve in admin.
- Notifications FREE: Gmail SMTP (or Brevo/Resend free) + wa.me links; WhatsApp Cloud API only if token provided, else log + skip gracefully. Every POST saves DB + queues email + logs to notifications (non-blocking).
- Admin: /admin JWT login (bcrypt, roles admin/recruiter/viewer). Dashboard counts, tables with status workflow (enquiries: new/contacted/qualified/closed; applications: applied/screening/interview/offered/hired/rejected), CRUD jobs/services/industries/faqs/insights, settings editor, resume viewer/download.
- Env: MONGODB_URI, JWT_SECRET, SMTP_HOST/PORT/USER/PASS/FROM, ADMIN_SEED_EMAIL/PASSWORD, CLOUDINARY_URL (or SUPABASE_*), WHATSAPP_TOKEN/PHONE_ID (optional), FRONTEND_URL, BACKEND_URL.

## UI_BRIEF (colours locked, layout free — from §7.2)
[PASTE_YOUR §7.2 LAYOUT CHOICES HERE — hero concept, section order, card treatment. If blank, keep §4 order with brand tokens.]

## 2. Pages (functions, any fresh layout)
- Header/footer/WhatsApp float/consultation modal (Name*,Phone*,Email*,Company,Need → POST /leads) + toasts.
- / : hero (dual CTA) + live jobs preview (GET /jobs?limit=3) + stats (GET /settings/public) + services preview + industries preview + process + USPs + dual-tab Quick Inquiry (→POST /leads) + testimonials + case study + platform teaser (→ early-access lead) + FAQ accordion (GET /faqs) + insights preview + final CTA.
- /services (+/[slug]), /industries (+/[slug] with sample jobs), /jobs (filters q/city/industry/exp/salary/type/sort + detail + Apply modal → POST /applications), /employers (checklist + form → POST /employer-enquiries), /candidates (form+upload → POST /candidate-applications), /about, /contact (→ POST /contact-messages), /admin/*.
- Seed 6 jobs + 9 services + 12 industries + 8 FAQs + 3 testimonials + 3 insights exactly per analysis.

## 3. API + validation (graded)
Base /api/v1. Implement every endpoint in §6 with Zod, proper status codes (200/201/400/401/403/404/409/413/429), pagination, dedupe (409 on duplicate application), file guards, Swagger examples, Jest+Supertest coverage for: create enquiry, candidate with upload, duplicate application 409, invalid phone 400, unauthorized admin 401/403, jobs filter.

## 4. Acceptance (backend-first, brand colours kept)
- [ ] All forms persist to MongoDB (verify in Atlas), toast success, email logged in notifications.
- [ ] /jobs filters + pagination + slug detail work; closed job blocks application (400).
- [ ] Upload pdf ≤5MB works, exe/oversize rejected (400/413).
- [ ] /admin login + CRUD + status transitions + resume download work; viewer role cannot delete (403).
- [ ] `npm run seed && npm test` green. No hardcoded copy (all from DB/settings). UI uses §7.1 tokens (navy/amber/green/Sora+Inter), responsive, no h-scroll, AA contrast.
```

---

## 9. FREE hosting + services map (₹0 to go live — limits + recommended combo)

> All free tiers verified as commonly-available. Check provider pages for 2026 quota changes before launch.

### 9.1 Recommended ₹0 combo (simplest, most reliable)

| Layer | Use this FREE | Why / limits | Alternative FREE |
|---|---|---|---|
| Database | **MongoDB Atlas M0** — 512MB, shared RAM, 100 connections | Enough for ~10k leads + jobs. Set Network Access `0.0.0.0/0` + DB user + `MONGODB_URI`. Upgrade to M2/M5 only when >512MB. | Supabase Postgres free is NOT Mongo — only if you abandon Mongo constraint. |
| Frontend | **Vercel Hobby** (or Netlify Starter / Cloudflare Pages) — 100GB bandwidth, auto-SSL, Git deploy | Best Next.js DX. Build cmd `npm run build`. Set `NEXT_PUBLIC_API_URL`. | Cloudflare Pages = unlimited bandwidth free (great if you expect traffic spikes). |
| Backend API | **Render Free Web Service** (750 hrs/mo, sleeps after 15min idle, ~50s cold start) | Fine for demo/MVP. Add `healthz` endpoint + UptimeRobot ping (free) to reduce sleep. Or **Koyeb Free** (faster wake, 2 services). | **Fly.io** free allowance (3×256MB VMs) — no sleep but needs credit card. **Oracle Always Free** VM (4 ARM cores, 24GB RAM) — best long-term free if you can SSH. |
| File uploads | **Cloudinary Free** — ~25GB storage + transformations | Direct unsigned upload preset for resumes (resource_type `raw`). Store `secure_url`. No local-disk ephemerality. | Supabase Storage free 1GB / Cloudflare R2 free 10GB + presigned URLs. NEVER rely on Render local disk (wiped on restart). |
| Email | **Gmail SMTP** (500/day) for Day-1, then **Brevo Free** (300/day) or **Resend Free** (3k/mo) | Use Nodemailer. `FROM` = your Gmail. Log every send in `notifications`. | SendGrid free 100/day. |
| WhatsApp | **wa.me deep links** (100% free, zero setup) as primary CTA + **WhatsApp Cloud API free tier** (1k free conversations/mo) optional | Ship wa.me first (`https://wa.me/919860500768?text=...`). Add Cloud API later only if you need auto-replies; gracefully skip if `WHATSAPP_TOKEN` missing. | Interakt/Gupshup free trials — avoid lock-in. |
| Auth | **Self JWT + bcrypt** | ₹0 forever. No Clerk/Auth0 bill. | — |
| Uptime/ping | **UptimeRobot Free** (50 monitors, 5-min) | Ping `/healthz` to keep Render warm. | Cron-job.org free. |
| DNS/SSL | **Cloudflare Free** | Free SSL + CDN + analytics in front of any host. | — |

### 9.2 Env template (free-tier values)
```bash
# DB (Atlas M0 free)
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/recruitment?retryWrites=true&w=majority
# Auth
JWT_SECRET=<openssl rand -hex 32>
ADMIN_SEED_EMAIL=admin@yourdomain.com
ADMIN_SEED_PASSWORD=<strong-12-chars>
# URLs
FRONTEND_URL=https://<your-app>.vercel.app
BACKEND_URL=https://<your-api>.onrender.com
# Email free (Gmail example — use App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=you@gmail.com
SMTP_PASS=<gmail-app-password>
SMTP_FROM="Hiring Portal <you@gmail.com>"
NOTIFY_ADMIN_EMAIL=you@gmail.com
# Uploads free (Cloudinary)
CLOUDINARY_URL=cloudinary://<key>:<secret>@<cloud>
# WhatsApp (optional — leave blank to use wa.me links only)
WHATSAPP_TOKEN=
WHATSAPP_PHONE_ID=
```

### 9.3 Deploy order (free)
1. Create Atlas M0 → whitelist `0.0.0.0/0` → get URI → run `npm run seed` locally once.
2. Push `apps/api` to Render (Free, Node 20, start `node dist/main`, health check `/healthz`) → set envs → copy `BACKEND_URL`.
3. Push `apps/web` to Vercel → set `NEXT_PUBLIC_API_URL=<BACKEND_URL>/api/v1` → deploy → copy `FRONTEND_URL` → add to API CORS.
4. Create Cloudinary unsigned preset `resumes` → set `CLOUDINARY_URL` on API → test upload.
5. Set Gmail App Password → test lead → check `notifications` collection + inbox.
6. Add Cloudflare (optional) + UptimeRobot ping every 5 min to `/healthz`.
7. Total cost: ₹0. Upgrade only when: Atlas >400MB, Render sleeps hurt UX (→ Koyeb $5 or Oracle Free VM), or email >300/day (→ Brevo $0 still covers).

### 9.4 Free-tier gotchas (must handle in code)
- Render sleeps → frontend must show `Waking server…` retry + 60s timeout on first POST.
- Atlas M0 100 connections → set Mongoose `maxPoolSize=10`, reuse connection in serverless.
- Ephemeral disk → never store uploads locally in prod; use Cloudinary/R2.
- Gmail spam → add SPF/DKIM via Cloudflare, keep subject `[New Lead]`, plain-text fallback.
- No backup on M0 → weekly `mongodump` via GitHub Action to R2 (free) — add to backlog.

---

## 10. What to do next (backend-first build order)

1. Scaffold monorepo + Zod validators + Mongoose models + indexes + seed (§4 data).
2. Build NestJS/Express API + Swagger + Jest tests (forms, filters, uploads, auth) — prove with `npm test` BEFORE any UI polish.
3. Wire notifications (email + wa.me + logs) + rate-limits + file guards.
4. Build NEW UI (§7 brief) on top of working API — any fresh design passes.
5. Add `/jobs/[slug]` filters + apply + admin pipeline + settings editor.
6. Deploy via §9 free combo, verify Atlas writes + email delivery + resume URLs.

**Use §8 prompt verbatim. Fill §7 design brief first — backend behavior stays frozen, visuals are yours.**

*Analysis based on live DOM text + network + bundle inspection. Numbers/copy are the site's claims — re-verify before publishing as your own. Free-tier quotas change — confirm on provider pricing pages.*
