import request from 'supertest';
import { API, TestContext, auth, createTestContext, pdfBuffer, settle } from './helpers';

describe('OAKsphere API (e2e)', () => {
  let ctx: TestContext;
  let publishedJobId: string;
  let reactSlug: string;
  let closedJobId: string;

  const api = () => request(ctx.server());
  const admin = () => auth(ctx.adminToken);

  const jobPayload = (overrides: Record<string, unknown> = {}) => ({
    title: 'Senior React Developer',
    city: 'Bengaluru',
    industry: 'IT',
    employmentType: 'full-time',
    experienceMin: 4,
    experienceMax: 7,
    salaryMin: 1_800_000,
    salaryMax: 2_800_000,
    description: 'Build the customer-facing platform in React and TypeScript.',
    skills: ['React', 'TypeScript', 'Next.js'],
    openings: 3,
    status: 'published',
    ...overrides,
  });

  beforeAll(async () => {
    ctx = await createTestContext();
  }, 180_000);

  afterAll(async () => {
    await ctx?.close();
  });

  /* ───────────────────────── health & settings ───────────────────────── */

  describe('health and settings', () => {
    it('exposes an unversioned health probe for uptime monitors', async () => {
      const response = await api().get('/healthz').expect(200);
      expect(response.body).toMatchObject({ ok: true, status: 'connected', mode: 'uri', message: null });
      // Enough detail for the site banner to name the database it is retrying.
      expect(String(response.body.host)).toContain('127.0.0.1');
      expect(typeof response.body.latencyMs).toBe('number');
      expect(response.body.database).toBe('oaksphere_test');
    });

    it('serves contact details from settings so the UI never hardcodes them', async () => {
      const response = await api().get(`${API}/settings/public`).expect(200);
      expect(response.body.sitePhone).toContain('98605');
      expect(response.body.whatsapp).toContain('wa.me');
      expect(response.body.stats.activeCandidates).toBe('8,500+');
    });
  });

  /* ──────────────────────────────── auth ─────────────────────────────── */

  describe('authentication and RBAC', () => {
    it('rejects a wrong password with 401', async () => {
      await api().post(`${API}/auth/login`).send({ email: 'admin@oaksphereconnect.com', password: 'wrong-password' }).expect(401);
    });

    it('rejects a malformed login payload with 400 and field errors', async () => {
      const response = await api().post(`${API}/auth/login`).send({ email: 'nope', password: 'x' }).expect(400);
      expect(response.body.errors.map((error: { path: string }) => error.path)).toEqual(
        expect.arrayContaining(['email', 'password']),
      );
    });

    it('returns the current session for a valid token', async () => {
      const response = await api().get(`${API}/auth/me`).set(admin()).expect(200);
      expect(response.body).toMatchObject({ email: 'admin@oaksphereconnect.com', role: 'admin' });
    });

    it('requires a token for protected routes', async () => {
      await api().get(`${API}/auth/me`).expect(401);
      await api().get(`${API}/admin/overview`).expect(401);
      await api().post(`${API}/jobs`).send(jobPayload()).expect(401);
      await api().get(`${API}/admin/leads`).set('Authorization', 'Bearer not-a-real-token').expect(401);
    });

    it('lets an admin create a viewer who cannot mutate data (403)', async () => {
      await api()
        .post(`${API}/admin/users`)
        .set(admin())
        .send({
          email: 'viewer@oaksphereconnect.com',
          password: 'ViewerPassw0rd!',
          name: 'Read Only',
          role: 'viewer',
        })
        .expect(201);

      const viewerToken = await ctx.login('viewer@oaksphereconnect.com', 'ViewerPassw0rd!');

      // Read access is fine…
      await api().get(`${API}/admin/overview`).set(auth(viewerToken)).expect(200);
      // …mutations are not.
      await api().post(`${API}/jobs`).set(auth(viewerToken)).send(jobPayload()).expect(403);
      await api()
        .post(`${API}/admin/faqs`)
        .set(auth(viewerToken))
        .send({ question: 'Nope?', answer: 'Nope.' })
        .expect(403);
      await api()
        .patch(`${API}/admin/enquiries/507f1f77bcf86cd799439011`)
        .set(auth(viewerToken))
        .send({ status: 'closed' })
        .expect(403);
      await api().delete(`${API}/jobs/${publishedJobId}`).set(auth(viewerToken)).expect(403);
    });
  });

  /* ──────────────────────────── jobs (admin) ─────────────────────────── */

  describe('job CRUD', () => {
    it('creates a published role with a generated slug', async () => {
      const response = await api().post(`${API}/jobs`).set(admin()).send(jobPayload()).expect(201);
      publishedJobId = response.body._id;
      reactSlug = response.body.slug;
      expect(reactSlug).toBe('senior-react-developer');
      expect(response.body.applicationCount).toBe(0);
    });

    it('creates supporting roles used by the filter tests', async () => {
      const roles = [
        jobPayload({
          title: 'Customer Support Lead',
          description: 'Lead a 22-agent voice and chat pod for a global consumer brand.',
          city: 'Pune',
          industry: 'BPO',
          experienceMin: 3,
          experienceMax: 5,
          salaryMin: 700_000,
          salaryMax: 1_000_000,
          skills: ['Voice support', 'Team leadership'],
        }),
        jobPayload({
          title: 'Branch Manager',
          description: 'Run a full-service retail branch with P&L ownership.',
          city: 'Mumbai',
          industry: 'BFSI',
          experienceMin: 6,
          experienceMax: 10,
          salaryMin: 1_200_000,
          salaryMax: 1_800_000,
          skills: ['Retail banking', 'CASA'],
        }),
        jobPayload({
          title: 'QA Engineer',
          description: 'Build and maintain automated regression suites for a payments platform.',
          city: 'Chennai',
          industry: 'IT',
          experienceMin: 3,
          experienceMax: 6,
          salaryMin: 600_000,
          salaryMax: 900_000,
          skills: ['Playwright', 'API testing'],
          employmentType: 'contract',
        }),
        // Never visible publicly.
        jobPayload({
          title: 'Draft Role',
          description: 'Internal draft role — not published yet.',
          status: 'draft',
          city: 'Kolkata',
        }),
      ];

      for (const role of roles) {
        await api().post(`${API}/jobs`).set(admin()).send(role).expect(201);
      }
    });

    it('rejects cross-field inconsistencies with 400', async () => {
      const response = await api()
        .post(`${API}/jobs`)
        .set(admin())
        .send(jobPayload({ experienceMin: 9, experienceMax: 2 }))
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors[0].path).toBe('experienceMax');
    });

    it('updates a role and creates a closed role for the application guard', async () => {
      const updated = await api()
        .patch(`${API}/jobs/${publishedJobId}`)
        .set(admin())
        .send({ openings: 5, isUrgent: true })
        .expect(200);
      expect(updated.body.openings).toBe(5);

      const closed = await api()
        .post(`${API}/jobs`)
        .set(admin())
        .send(
          jobPayload({
            title: 'Closed Role',
            description: 'A mandate we closed last month.',
            status: 'closed',
            city: 'Noida',
          }),
        )
        .expect(201);
      closedJobId = closed.body._id;
      expect(closed.body.closedAt).toBeTruthy();
    });
  });

  /* ──────────────────────────── jobs (public) ────────────────────────── */

  describe('public job browsing', () => {
    it('lists only published roles with a pagination envelope', async () => {
      const response = await api().get(`${API}/jobs`).expect(200);
      expect(response.body).toMatchObject({ page: 1, limit: 12 });
      expect(response.body.total).toBe(4);
      expect(response.body.data.every((job: { status: string }) => job.status === 'published')).toBe(true);
    });

    it('paginates', async () => {
      const response = await api().get(`${API}/jobs?limit=2&page=2`).expect(200);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.totalPages).toBe(2);
      expect(response.body.hasNext).toBe(false);
    });

    it('searches by keyword', async () => {
      const response = await api().get(`${API}/jobs?q=react`).expect(200);
      expect(response.body.total).toBe(1);
      expect(response.body.data[0].slug).toBe('senior-react-developer');
    });

    it('filters by city, industry, employment type and salary floor', async () => {
      expect((await api().get(`${API}/jobs?city=Pune`).expect(200)).body.data[0].city).toBe('Pune');
      expect((await api().get(`${API}/jobs?industry=IT`).expect(200)).body.total).toBe(2);
      expect((await api().get(`${API}/jobs?type=contract`).expect(200)).body.total).toBe(1);
      expect((await api().get(`${API}/jobs?salaryMin=1500000`).expect(200)).body.total).toBe(2);
    });

    it('filters by experience that falls inside the role band', async () => {
      const response = await api().get(`${API}/jobs?exp=5`).expect(200);
      expect(response.body.total).toBe(3);
      const titles = response.body.data.map((job: { title: string }) => job.title).sort();
      expect(titles).toEqual(['Customer Support Lead', 'QA Engineer', 'Senior React Developer']);
    });

    it('sorts by salary descending', async () => {
      const response = await api().get(`${API}/jobs?sort=salary_desc&limit=1`).expect(200);
      expect(response.body.data[0].title).toBe('Senior React Developer');
    });

    it('returns filter dropdown values derived from live data', async () => {
      const response = await api().get(`${API}/jobs/filters`).expect(200);
      expect(response.body.cities).toEqual(expect.arrayContaining(['Bengaluru', 'Pune', 'Mumbai', 'Chennai']));
      expect(response.body.industries).toEqual(expect.arrayContaining(['IT', 'BPO', 'BFSI']));
      expect(response.body.industryCounts).toContainEqual({ industry: 'IT', count: 2 });
    });

    it('serves a role detail by slug and counts the view', async () => {
      const response = await api().get(`${API}/jobs/${reactSlug}`).expect(200);
      expect(response.body.viewCount).toBeGreaterThanOrEqual(1);
      expect(response.body.salaryMin).toBe(1_800_000);
    });

    it('reports the live pipeline counters', async () => {
      const response = await api().get(`${API}/jobs/stats/pipeline`).expect(200);
      expect(response.body).toMatchObject({ published: 4, draft: 1, closed: 1 });
    });

    it('404s an unknown or unpublished slug', async () => {
      await api().get(`${API}/jobs/does-not-exist`).expect(404);
    });
  });

  /* ────────────────────────────── forms ─────────────────────────────── */

  describe('lead capture', () => {
    it('stores an employer quick-inquiry lead and returns a reference', async () => {
      const response = await api()
        .post(`${API}/leads`)
        .send({
          type: 'employer',
          company: 'Acme Retail',
          name: 'Riya Sharma',
          phone: '+91 98605 00768',
          email: 'riya@acmeretail.in',
          role: 'Store Manager',
          openings: 12,
          brief: 'Opening 3 stores in Pune next quarter.',
        })
        .expect(201);

      expect(response.body).toMatchObject({ ok: true });
      expect(response.body.reference).toMatch(/^LEAD-/);
      // Phone is normalised to a canonical value before storage.
      const stored = await api().get(`${API}/admin/leads?type=employer`).set(admin()).expect(200);
      expect(stored.body.data[0].phone).toBe('+919860500768');
    });

    it('stores candidate, modal and early-access leads', async () => {
      await api()
        .post(`${API}/leads`)
        .send({
          type: 'candidate',
          name: 'Arjun Mehta',
          phone: '9820011223',
          email: 'arjun@example.com',
          role: 'QA Engineer',
          experience: 4,
          skills: 'Playwright, Selenium',
        })
        .expect(201);

      await api()
        .post(`${API}/leads`)
        .send({ type: 'modal', name: 'Neha Kulkarni', phone: '9833445566', email: 'neha@example.com', need: 'Bulk hiring in Nagpur' })
        .expect(201);

      await api()
        .post(`${API}/leads`)
        .send({ type: 'early-access', name: 'Vikram Rao', email: 'vikram@example.com', interest: 'AI matching' })
        .expect(201);

      const response = await api().get(`${API}/admin/leads`).set(admin()).expect(200);
      expect(response.body.total).toBe(4);
    });

    it('rejects an invalid Indian phone number with 400', async () => {
      const response = await api()
        .post(`${API}/leads`)
        .send({
          type: 'employer',
          company: 'Acme Retail',
          name: 'Riya Sharma',
          phone: '12345',
          email: 'riya@acmeretail.in',
          role: 'Store Manager',
          openings: 2,
        })
        .expect(400);

      expect(response.body.errors).toContainEqual({
        path: 'phone',
        message: 'Enter a valid 10-digit Indian mobile number',
      });
    });

    it('rejects a filled honeypot with 400', async () => {
      await api()
        .post(`${API}/leads`)
        .send({
          type: 'early-access',
          name: 'Spam Bot',
          email: 'bot@example.com',
          hp: 'http://spam.example.com',
        })
        .expect(400);
    });

    it('accepts employer enquiries', async () => {
      const response = await api()
        .post(`${API}/employer-enquiries`)
        .send({
          company: 'Northwind Logistics',
          contactName: 'Sandeep Iyer',
          email: 'sandeep@northwind.in',
          phone: '9765432101',
          jobTitle: 'Warehouse Supervisor',
          openings: 25,
          location: 'Hyderabad',
          serviceType: 'Bulk Hiring (100+)',
          message: 'Need 25 supervisors across two fulfilment centres.',
        })
        .expect(201);
      expect(response.body.reference).toMatch(/^EMP-/);
    });

    it('accepts contact messages and rejects a too-short message', async () => {
      await api()
        .post(`${API}/contact-messages`)
        .send({
          name: 'Priya Nair',
          phone: '9700112233',
          email: 'priya@example.com',
          subject: 'Partnership enquiry',
          message: 'We would like to discuss a recruitment partnership for our Kochi office.',
        })
        .expect(201);

      await api()
        .post(`${API}/contact-messages`)
        .send({ name: 'Priya Nair', phone: '9700112233', email: 'priya@example.com', subject: 'Hi', message: 'short' })
        .expect(400);
    });
  });

  /* ───────────────────────── resumes & applications ─────────────────── */

  describe('resume uploads and job applications', () => {
    it('accepts a candidate profile with a PDF resume', async () => {
      const response = await api()
        .post(`${API}/candidate-applications`)
        .field('fullName', 'Kavya Reddy')
        .field('phone', '9845012345')
        .field('email', 'kavya@example.com')
        .field('preferredRole', 'React Developer')
        .field('experience', '5')
        .field('currentCity', 'Bengaluru')
        .field('skills', 'React, TypeScript')
        .attach('resume', pdfBuffer(), { filename: 'kavya-resume.pdf', contentType: 'application/pdf' })
        .expect(201);

      expect(response.body.resumeUrl).toContain('/uploads/resumes/');
      expect(response.body.reference).toMatch(/^CAN-/);
    });

    it('collapses a repeat submission from the same email into one CRM record', async () => {
      const response = await api()
        .post(`${API}/candidate-applications`)
        .field('fullName', 'Kavya Reddy')
        .field('phone', '9845012345')
        .field('email', 'kavya@example.com')
        .field('preferredRole', 'Senior React Developer')
        .field('experience', '6')
        .attach('resume', pdfBuffer(), { filename: 'kavya-resume-2.pdf', contentType: 'application/pdf' })
        .expect(201);

      expect(response.body.duplicate).toBe(true);
      const list = await api().get(`${API}/admin/candidates`).set(admin()).expect(200);
      expect(list.body.total).toBe(1);
    });

    it('requires a resume and rejects the wrong file type with 400', async () => {
      await api()
        .post(`${API}/candidate-applications`)
        .field('fullName', 'No Resume')
        .field('phone', '9845012345')
        .field('email', 'noresume@example.com')
        .field('preferredRole', 'QA Engineer')
        .field('experience', '3')
        .expect(400);

      await api()
        .post(`${API}/candidate-applications`)
        .field('fullName', 'Bad File')
        .field('phone', '9845012345')
        .field('email', 'badfile@example.com')
        .field('preferredRole', 'QA Engineer')
        .field('experience', '3')
        .attach('resume', Buffer.from('MZ\x90\x00'), { filename: 'virus.exe', contentType: 'application/x-msdownload' })
        .expect(400);
    });

    it('rejects an oversized resume with 413', async () => {
      await api()
        .post(`${API}/candidate-applications`)
        .field('fullName', 'Big File')
        .field('phone', '9845012345')
        .field('email', 'bigfile@example.com')
        .field('preferredRole', 'QA Engineer')
        .field('experience', '3')
        .attach('resume', pdfBuffer(6 * 1024 * 1024), { filename: 'huge.pdf', contentType: 'application/pdf' })
        .expect(413);
    });

    it('uploads a standalone resume and returns a URL', async () => {
      const response = await api()
        .post(`${API}/uploads/resume`)
        .attach('resume', pdfBuffer(), { filename: 'standalone.docx', contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
        .expect(201);

      expect(response.body.url).toBeTruthy();
      expect(response.body.provider).toBe('local');
    });

    it('accepts an application, blocks duplicates with 409 and blocks closed roles with 400', async () => {
      const application = {
        jobId: publishedJobId,
        name: 'Aditya Bhat',
        phone: '9880011223',
        email: 'aditya@example.com',
        coverNote: 'Five years of React and TypeScript.',
      };

      const created = await api()
        .post(`${API}/applications`)
        .field('jobId', application.jobId)
        .field('name', application.name)
        .field('phone', application.phone)
        .field('email', application.email)
        .field('coverNote', application.coverNote)
        .attach('resume', pdfBuffer(), { filename: 'aditya.pdf', contentType: 'application/pdf' })
        .expect(201);

      expect(created.body.reference).toMatch(/^APP-/);

      await api()
        .post(`${API}/applications`)
        .field('jobId', application.jobId)
        .field('name', application.name)
        .field('phone', application.phone)
        .field('email', application.email)
        .expect(409);

      await api()
        .post(`${API}/applications`)
        .field('jobId', closedJobId)
        .field('name', 'Aditya Bhat')
        .field('phone', '9880011223')
        .field('email', 'aditya@example.com')
        .expect(400);

      await api()
        .post(`${API}/applications`)
        .field('jobId', '507f1f77bcf86cd799439011')
        .field('name', 'Ghost User')
        .field('phone', '9880011223')
        .field('email', 'ghost@example.com')
        .expect(404);
    });

    it('counts the application against the role', async () => {
      const response = await api().get(`${API}/jobs/${reactSlug}`).expect(200);
      expect(response.body.applicationCount).toBe(1);
    });
  });

  /* ───────────────────────────── admin inbox ────────────────────────── */

  describe('admin inbox', () => {
    beforeAll(async () => {
      // Notifications are fire-and-forget; let them land before asserting.
      await settle(400);
    });

    it('summarises everything needing attention', async () => {
      const response = await api().get(`${API}/admin/overview`).set(admin()).expect(200);
      expect(response.body.totals.leads).toBe(4);
      expect(response.body.totals.applications).toBe(1);
      expect(response.body.totals.candidates).toBe(1);
      expect(response.body.needsAttention.newLeads).toBe(4);
      expect(response.body.recent.leads).toHaveLength(4);
    });

    it('moves an application through the pipeline and appends an audit note', async () => {
      const list = await api().get(`${API}/admin/applications?status=applied`).set(admin()).expect(200);
      const applicationId = list.body.data[0]._id;

      const updated = await api()
        .patch(`${API}/admin/applications/${applicationId}`)
        .set(admin())
        .send({ status: 'interview', assignedTo: 'recruiter@oaksphereconnect.com', note: 'Interview booked for Friday' })
        .expect(200);

      expect(updated.body.status).toBe('interview');
      expect(updated.body.notes).toHaveLength(1);
      expect(updated.body.notes[0].by).toBe('admin@oaksphereconnect.com');
    });

    it('shows the admin jobs board including drafts and closed roles', async () => {
      const all = await api().get(`${API}/admin/jobs`).set(admin()).expect(200);
      expect(all.body.total).toBe(6);

      const drafts = await api().get(`${API}/admin/jobs?status=draft`).set(admin()).expect(200);
      expect(drafts.body.total).toBe(1);
      expect(drafts.body.data[0].status).toBe('draft');

      // The public board still hides them.
      expect((await api().get(`${API}/jobs`).expect(200)).body.total).toBe(4);
    });

    it('filters the applications board by status', async () => {
      const response = await api().get(`${API}/admin/applications?status=interview`).set(admin()).expect(200);
      expect(response.body.total).toBe(1);
      expect(response.body.data[0].jobTitle).toBe('Senior React Developer');
    });

    it('lets a viewer read the jobs board but not edit it', async () => {
      const viewerToken = await ctx.login('viewer@oaksphereconnect.com', 'ViewerPassw0rd!');
      await api().get(`${API}/admin/jobs`).set(auth(viewerToken)).expect(200);
      await api()
        .patch(`${API}/jobs/${publishedJobId}`)
        .set(auth(viewerToken))
        .send({ isUrgent: false })
        .expect(403);
    });

    it('lists and updates employer enquiries', async () => {
      const list = await api().get(`${API}/admin/enquiries`).set(admin()).expect(200);
      expect(list.body.total).toBe(1);

      const updated = await api()
        .patch(`${API}/admin/enquiries/${list.body.data[0]._id}`)
        .set(admin())
        .send({ status: 'qualified' })
        .expect(200);
      expect(updated.body.status).toBe('qualified');
    });

    it('lists contact messages and candidates', async () => {
      expect((await api().get(`${API}/admin/contact-messages`).set(admin()).expect(200)).body.total).toBe(1);
      const candidates = await api().get(`${API}/admin/candidates?q=Kavya`).set(admin()).expect(200);
      expect(candidates.body.total).toBe(1);
    });

    it('logs a notification record for every submission', async () => {
      const response = await api().get(`${API}/admin/notifications`).set(admin()).expect(200);
      expect(response.body.length).toBeGreaterThan(0);
      const templates = response.body.map((row: { template: string }) => row.template);
      expect(templates).toEqual(expect.arrayContaining(['admin-application', 'admin-lead']));
      // No SMTP in tests, so records must honestly say "skipped" — never "sent".
      expect(response.body.every((row: { status: string }) => row.status === 'skipped')).toBe(true);
      expect(response.body[0].preview ?? '').toBeDefined();
    });

    it('redirects to the stored resume for download', async () => {
      const list = await api().get(`${API}/admin/applications`).set(admin()).expect(200);
      const response = await api()
        .get(`${API}/admin/resumes/applications/${list.body.data[0]._id}`)
        .set(admin())
        .redirects(0)
        .expect(302);
      expect(response.headers.location).toContain('/uploads/resumes/');
    });

    it('accepts a query token for downloads but not for writes', async () => {
      const list = await api().get(`${API}/admin/applications`).set(admin()).expect(200);
      const id = list.body.data[0]._id;

      await api()
        .get(`${API}/admin/resumes/applications/${id}?token=${ctx.adminToken}`)
        .redirects(0)
        .expect(302);

      // A GET-only escape hatch must never authorise a mutation.
      await api()
        .patch(`${API}/admin/applications/${id}?token=${ctx.adminToken}`)
        .send({ status: 'screening' })
        .expect(401);
    });

    it('404s when a record has no resume attached', async () => {
      const list = await api().get(`${API}/admin/candidates`).set(admin()).expect(200);
      // The candidate does have a resume; use a bogus id to prove the guard.
      await api().get(`${API}/admin/resumes/candidates/507f1f77bcf86cd799439011`).set(admin()).expect(404);
      expect(list.body.data[0].resume.url).toContain('/uploads/resumes/');
    });
  });

  /* ──────────────────────────── CMS content ─────────────────────────── */

  describe('content management', () => {
    it('requires auth to mutate content', async () => {
      await api().post(`${API}/admin/services`).send({ title: 'Nope', shortDesc: 'Nope' }).expect(401);
    });

    it('creates services, industries, faqs, testimonials and insights, then serves them publicly', async () => {
      const service = await api()
        .post(`${API}/admin/services`)
        .set(admin())
        .send({
          title: 'Permanent Staffing',
          shortDesc: 'Full-time hires across IT, BPO and BFSI.',
          longDesc: 'Intake, calibrated sourcing, screening and offer follow-through.',
          deliverables: ['Verified shortlist in 48 hours', 'Interview coordination'],
          sla: 'First shortlist in 48 hours',
          order: 1,
        })
        .expect(201);
      expect(service.body.slug).toBe('permanent-staffing');

      const industry = await api()
        .post(`${API}/admin/industries`)
        .set(admin())
        .send({ title: 'IT', desc: 'Product, services and GCC hiring.', jobCountLabel: '4,800+', order: 1 })
        .expect(201);

      await api()
        .post(`${API}/admin/faqs`)
        .set(admin())
        .send({ question: 'Do you charge candidates any fee?', answer: 'Never.', audience: 'candidate', order: 1 })
        .expect(201);
      await api()
        .post(`${API}/admin/faqs`)
        .set(admin())
        .send({ question: 'How fast is the first shortlist?', answer: 'Within 48 hours.', audience: 'employer', order: 2 })
        .expect(201);

      await api()
        .post(`${API}/admin/testimonials`)
        .set(admin())
        .send({ quote: 'Their screening is calibrated.', authorRole: 'Engineering Director', company: 'SaaS Co', rating: 5 })
        .expect(201);

      await api()
        .post(`${API}/admin/insights`)
        .set(admin())
        .send({ title: 'The 21-day time-to-hire', tag: 'Operations', excerpt: 'Where the days actually go.', body: 'Day 1 to day 21.' })
        .expect(201);

      const services = await api().get(`${API}/services`).expect(200);
      expect(services.body).toHaveLength(1);
      expect(services.body[0].deliverables).toHaveLength(2);

      const detail = await api().get(`${API}/services/permanent-staffing`).expect(200);
      expect(detail.body.sla).toContain('48 hours');

      const industryDetail = await api().get(`${API}/industries/${industry.body.slug}`).expect(200);
      expect(industryDetail.body.industry.title).toBe('IT');
      expect(industryDetail.body.totalJobs).toBe(2);
      expect(industryDetail.body.jobs).toHaveLength(2);

      const faqs = await api().get(`${API}/faqs?audience=candidate`).expect(200);
      expect(faqs.body).toHaveLength(1);
      expect(faqs.body[0].audience).toBe('candidate');

      const snapshot = await api().get(`${API}/content/public`).expect(200);
      expect(Object.keys(snapshot.body).sort()).toEqual(
        ['faqs', 'industries', 'insights', 'services', 'testimonials'].sort(),
      );
    });

    it('updates content and deletes it', async () => {
      const list = await api().get(`${API}/admin/testimonials`).set(admin()).expect(200);
      const id = list.body[0]._id;

      const updated = await api()
        .patch(`${API}/admin/testimonials/${id}`)
        .set(admin())
        .send({ rating: 4 })
        .expect(200);
      expect(updated.body.rating).toBe(4);

      await api().delete(`${API}/admin/testimonials/${id}`).set(admin()).expect(200);
      expect((await api().get(`${API}/testimonials`).expect(200)).body).toHaveLength(0);
    });

    it('lets an admin edit site settings', async () => {
      const updated = await api()
        .patch(`${API}/admin/settings`)
        .set(admin())
        .send({ stats: { activeCandidates: '9,100+' }, coverage: 'India · 30+ cities' })
        .expect(200);

      expect(updated.body.stats.activeCandidates).toBe('9,100+');
      // Other stats keep their defaults after a partial update.
      expect(updated.body.stats.rolesClosed).toBe('320+');

      const publicSettings = await api().get(`${API}/settings/public`).expect(200);
      expect(publicSettings.body.stats.activeCandidates).toBe('9,100+');
    });
  });

  /* ──────────────────────────── soft delete ─────────────────────────── */

  describe('soft delete', () => {
    it('closes a role instead of destroying it and blocks further applications', async () => {
      await api().delete(`${API}/jobs/${publishedJobId}`).set(admin()).expect(200);

      await api().get(`${API}/jobs/${reactSlug}`).expect(404);
      const response = await api().get(`${API}/jobs`).expect(200);
      expect(response.body.total).toBe(3);

      const pipeline = await api().get(`${API}/jobs/stats/pipeline`).expect(200);
      expect(pipeline.body.closed).toBe(2);

      // The application history survives the close.
      const applications = await api().get(`${API}/admin/applications`).set(admin()).expect(200);
      expect(applications.body.total).toBe(1);
    });
  });
});