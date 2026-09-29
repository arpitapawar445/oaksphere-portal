/**
 * Seed content replicated from the OAKsphere analysis (§4).
 * Numbers are the site's published claims — re-verify before using them as your own.
 */

export const JOBS = [
  {
    title: 'Senior React Developer',
    slug: 'senior-react-developer-bengaluru',
    companyType: 'Product company · Series B',
    clientName: 'Confidential — disclosed on shortlist',
    city: 'Bengaluru',
    state: 'Karnataka',
    industry: 'IT',
    employmentType: 'full-time',
    experienceMin: 4,
    experienceMax: 7,
    salaryMin: 1_800_000,
    salaryMax: 2_800_000,
    description:
      'Own the customer-facing web platform of a fast-scaling SaaS product. You will work with a ' +
      'TypeScript + React 18 codebase, ship weekly, and influence frontend architecture decisions ' +
      'alongside a 9-person engineering team.',
    responsibilities: [
      'Build and maintain React 18 / TypeScript features end to end',
      'Own performance budgets and Core Web Vitals for the customer app',
      'Partner with design on a shared component library',
      'Mentor two mid-level engineers through reviews and pairing',
    ],
    skills: ['React', 'TypeScript', 'Next.js', 'Redux Toolkit', 'Testing Library', 'REST & GraphQL'],
    perks: ['Hybrid — 2 days in office', 'ESOPs', 'Health cover for family', 'Annual learning budget'],
    openings: 3,
    status: 'published',
    isUrgent: true,
  },
  {
    title: 'Customer Support Lead',
    slug: 'customer-support-lead-pune',
    companyType: 'BPO / shared services',
    clientName: 'Confidential — disclosed on shortlist',
    city: 'Pune',
    state: 'Maharashtra',
    industry: 'BPO',
    employmentType: 'full-time',
    experienceMin: 3,
    experienceMax: 5,
    salaryMin: 700_000,
    salaryMax: 1_000_000,
    description:
      'Lead a 22-agent voice and chat pod for a global consumer brand. You will own shift rosters, ' +
      'SLA adherence and quality scores while keeping attrition low.',
    responsibilities: [
      'Run daily huddles, rosters and floor support for a 22-agent pod',
      'Drive CSAT and first-response SLA above 92%',
      'Coach team leads and run weekly quality calibrations',
      'Escalation owner for critical customer issues',
    ],
    skills: ['Team leadership', 'Voice & chat operations', 'CSAT / SLA reporting', 'CRM tools', 'Six Sigma basics'],
    perks: ['Rotational shifts with night allowance', 'Cab facility', 'Performance bonus'],
    openings: 2,
    status: 'published',
    isUrgent: false,
  },
  {
    title: 'Branch Manager — Retail Banking',
    slug: 'branch-manager-retail-banking-mumbai',
    companyType: 'Private sector bank',
    clientName: 'Confidential — disclosed on shortlist',
    city: 'Mumbai',
    state: 'Maharashtra',
    industry: 'BFSI',
    employmentType: 'full-time',
    experienceMin: 6,
    experienceMax: 10,
    salaryMin: 1_200_000,
    salaryMax: 1_800_000,
    description:
      'Run a full-service retail branch: P&L, liability growth, cross-sell of wealth products and ' +
      'regulatory compliance. Ideal for a deputy branch head ready for the next step.',
    responsibilities: [
      'Own branch P&L, deposits and fee-income targets',
      'Lead 18–25 staff across relationship and service desks',
      'Drive CASA growth and cross-sell of insurance and mutual funds',
      'Ensure audit, KYC and AML compliance with zero observations',
    ],
    skills: ['Retail banking', 'CASA & liabilities', 'Cross-sell', 'Team management', 'Regulatory compliance'],
    perks: ['Quarterly incentives', 'Home city posting considered', 'Structured promotion path'],
    openings: 1,
    status: 'published',
    isUrgent: false,
  },
  {
    title: 'Staff Nurse — Multi-speciality',
    slug: 'staff-nurse-multi-speciality-delhi',
    companyType: 'Hospital chain',
    clientName: 'Confidential — disclosed on shortlist',
    city: 'Delhi',
    state: 'Delhi NCR',
    industry: 'Healthcare',
    employmentType: 'full-time',
    experienceMin: 2,
    experienceMax: 5,
    salaryMin: 400_000,
    salaryMax: 600_000,
    description:
      'Provide bedside care in a 300-bed multi-speciality hospital across ICU, ward and OT rotations. ' +
      'Nurses with ICU or OT exposure are prioritised.',
    responsibilities: [
      'Deliver patient care as per clinical protocols',
      'Maintain medication, vitals and intake/output records',
      'Support doctors during rounds and procedures',
      'Follow infection-control and safety standards',
    ],
    skills: ['GNM / B.Sc Nursing', 'ICU or OT experience', 'Patient documentation', 'Emergency response'],
    perks: ['Accommodation support', 'Shift allowance', 'Annual health check-up'],
    openings: 6,
    status: 'published',
    isUrgent: true,
  },
  {
    title: 'Warehouse Supervisor',
    slug: 'warehouse-supervisor-hyderabad',
    companyType: 'Supply chain / 3PL',
    clientName: 'Confidential — disclosed on shortlist',
    city: 'Hyderabad',
    state: 'Telangana',
    industry: 'Logistics',
    employmentType: 'full-time',
    experienceMin: 2,
    experienceMax: 4,
    salaryMin: 350_000,
    salaryMax: 500_000,
    description:
      'Supervise inbound, putaway and dispatch for a 120,000 sq ft fulfilment centre handling ' +
      '18,000+ orders a day.',
    responsibilities: [
      'Manage a shift of 40+ pickers and packers',
      'Keep inventory accuracy above 99.5%',
      'Run safety briefings and 5S on the floor',
      'Coordinate with transport for on-time dispatch',
    ],
    skills: ['Warehouse operations', 'WMS', 'Inventory control', 'Team supervision', 'Safety compliance'],
    perks: ['Shift allowance', 'Two meals on duty', 'Overtime pay'],
    openings: 4,
    status: 'published',
    isUrgent: false,
  },
  {
    title: 'QA Engineer — Automation',
    slug: 'qa-engineer-automation-chennai',
    companyType: 'IT services / product',
    clientName: 'Confidential — disclosed on shortlist',
    city: 'Chennai',
    state: 'Tamil Nadu',
    industry: 'IT',
    employmentType: 'full-time',
    experienceMin: 3,
    experienceMax: 6,
    salaryMin: 600_000,
    salaryMax: 900_000,
    description:
      'Build and maintain automated regression suites for a payments platform where release quality ' +
      'is non-negotiable.',
    responsibilities: [
      'Design and maintain Playwright/Cypress regression suites',
      'Own API test automation with Postman and RestAssured',
      'Triage defects with developers and product owners',
      'Publish release-quality dashboards',
    ],
    skills: ['Playwright', 'Cypress', 'API testing', 'SQL', 'CI/CD', 'Jira'],
    perks: ['Hybrid model', 'Certification sponsorship', 'Flexible hours'],
    openings: 2,
    status: 'published',
    isUrgent: false,
  },
] as const;

export const SERVICES = [
  {
    slug: 'permanent-staffing',
    title: 'Permanent Staffing',
    shortDesc: 'Full-time hires across IT, BPO, BFSI, healthcare and manufacturing.',
    longDesc:
      'End-to-end permanent hiring: intake workshop, calibrated sourcing from a 10,000+ candidate ' +
      'network, structured screening, interview coordination and offer-to-joining follow-through. ' +
      'Every profile is reference-checked and salary-validated before it reaches you.',
    icon: 'users',
    audience: 'employer',
    deliverables: [
      'Calibrated job description and intake call',
      'Verified shortlist within 48 hours',
      'Interview scheduling and candidate feedback',
      'Offer negotiation and joining follow-up',
    ],
    sla: 'First shortlist in 48 hours · average close in 21 days',
    order: 1,
  },
  {
    slug: 'contract-staffing',
    title: 'Contract Staffing',
    shortDesc: 'Flexible contract manpower with payroll and compliance handled by us.',
    longDesc:
      'Scale a team for a project or a peak season without adding permanent headcount. We handle ' +
      'contracts, statutory compliance, monthly payroll and on-site support so your managers only ' +
      'manage the work.',
    icon: 'calendar',
    audience: 'employer',
    deliverables: [
      'Contract manpower mapped to your project timeline',
      'PF, ESI, TDS and statutory compliance',
      'Monthly payroll and invoices',
      'Replacement within 7 days for exits',
    ],
    sla: 'Deployment within 5–10 working days',
    order: 2,
  },
  {
    slug: 'bulk-hiring',
    title: 'Bulk Hiring (100+)',
    shortDesc: 'Drive-based mass hiring for openings above 100 positions.',
    longDesc:
      'Dedicated sourcing pods, multi-city drives, mobile assessment and on-the-spot offer letters. ' +
      'Built for BPO ramps, retail rollouts, logistics expansion and hospital staffing.',
    icon: 'layers',
    audience: 'employer',
    deliverables: [
      'City-wise drive plan and venues',
      'Vendor and college channel activation',
      'Mass screening with documented scorecards',
      'Daily ramp tracker for your leadership',
    ],
    sla: '100+ offers in 21–30 days',
    order: 3,
  },
  {
    slug: 'campus-hiring',
    title: 'Campus Hiring (Tier-1/2/3)',
    shortDesc: 'Fresher and intern hiring across engineering, commerce and nursing campuses.',
    longDesc:
      'Campus branding, aptitude and coding assessments, panel coordination and internship-to-hire ' +
      'tracking across Tier-1, Tier-2 and Tier-3 institutes pan-India.',
    icon: 'graduation-cap',
    audience: 'employer',
    deliverables: [
      'Campus calendar and eligibility mapping',
      'Online assessment and shortlisting',
      'Interview panels and drive logistics',
      'Offer rollout and joining ratio tracking',
    ],
    sla: 'Drive executed within 3 weeks of sign-off',
    order: 4,
  },
  {
    slug: 'executive-search',
    title: 'Executive Search (CXO)',
    shortDesc: 'Confidential leadership mandates from director to C-suite.',
    longDesc:
      'Market mapping, discreet outreach and leadership assessment for CXO and functional head roles. ' +
      'Research-led search with a curated, closed longlist before any approach is made.',
    icon: 'crown',
    audience: 'employer',
    deliverables: [
      'Market map and compensation benchmarking',
      'Confidential approach and assessment',
      'Longlist of 6–8 assessed leaders',
      'Onboarding and 90-day integration support',
    ],
    sla: 'Longlist in 10 working days',
    order: 5,
  },
  {
    slug: 'payroll-compliance',
    title: 'Payroll & Compliance',
    shortDesc: 'Managed payroll, statutory filings and compliant documentation.',
    longDesc:
      'Run payroll for permanent and contract teams: salary structuring, PF/ESI/PT filings, TDS, ' +
      'full-and-final settlements and audit-ready documentation under one monthly invoice.',
    icon: 'receipt',
    audience: 'employer',
    deliverables: [
      'Monthly payroll processing and payslips',
      'PF, ESI, PT and TDS filings',
      'Full-and-final settlement support',
      'Compliance calendar and audit pack',
    ],
    sla: 'Payroll closure by the 3rd of every month',
    order: 6,
  },
  {
    slug: 'remote-hybrid-hiring',
    title: 'Remote & Hybrid Hiring',
    shortDesc: 'Distributed teams hired from anywhere in India with tooling in place.',
    longDesc:
      'Sourcing for remote-first and hybrid mandates, including remote onboarding, device and ' +
      'background verification coordination, and location-agnostic salary benchmarking.',
    icon: 'globe',
    audience: 'employer',
    deliverables: [
      'Location-agnostic talent pool',
      'Remote interview and assessment setup',
      'Background verification coordination',
      'Distributed onboarding support',
    ],
    sla: 'First shortlist in 72 hours',
    order: 7,
  },
  {
    slug: 'gig-flexi-staffing',
    title: 'Gig & Flexi Staffing',
    shortDesc: 'On-demand shifts for events, retail floors and seasonal fulfilment.',
    longDesc:
      'Shift-based gig staffing with verified workers, attendance tracking and payout management. ' +
      'Ideal for festive peaks, events, exhibitions and last-mile fulfilment.',
    icon: 'zap',
    audience: 'employer',
    deliverables: [
      'Shift-wise manpower allocation',
      'Biometric or app-based attendance',
      'Same-week payout settlement',
      'Site supervisor on all large deployments',
    ],
    sla: 'Manpower on site within 48 hours',
    order: 8,
  },
  {
    slug: 'walk-in-drives',
    title: 'Walk-in Drives',
    shortDesc: 'Managed walk-in recruitment — venue, screening and same-day offers.',
    longDesc:
      'We plan, market and run walk-in drives end to end: venue booking, candidate mobilisation via ' +
      'WhatsApp campaigns, on-site screening, and offer desks for same-day closure.',
    icon: 'door-open',
    audience: 'employer',
    deliverables: [
      'Drive plan, venue and branding',
      'WhatsApp and database mobilisation',
      'On-site screening and coordination',
      'Same-day offer desk setup',
    ],
    sla: 'Drive delivered within 2 weeks',
    order: 9,
  },
] as const;

export const INDUSTRIES = [
  { slug: 'it', title: 'IT', jobCountLabel: '4,800+', jobCount: 4800, desc: 'Product, services and GCC hiring across frontend, backend, cloud, data and QA.', rolesHired: ['Full-stack Engineer', 'DevOps Engineer', 'Data Engineer', 'QA Automation', 'Engineering Manager'], skills: ['React', 'Node.js', 'AWS', 'Kubernetes', 'Python', 'Playwright'], order: 1 },
  { slug: 'bpo', title: 'BPO', jobCountLabel: '3,200+', jobCount: 3200, desc: 'Voice, chat and back-office staffing for domestic and international processes.', rolesHired: ['Customer Support Associate', 'Team Lead', 'Operations Manager', 'Quality Analyst'], skills: ['Voice support', 'Chat support', 'SLA reporting', 'CRM', 'Escalation handling'], order: 2 },
  { slug: 'bfsi', title: 'BFSI', jobCountLabel: '1,650+', jobCount: 1650, desc: 'Banking, lending, insurance and fintech roles from executive to branch leadership.', rolesHired: ['Relationship Manager', 'Branch Manager', 'Credit Analyst', 'Insurance Advisor'], skills: ['CASA', 'Lending', 'Financial analysis', 'Cross-sell', 'Compliance'], order: 3 },
  { slug: 'healthcare', title: 'Healthcare', jobCountLabel: '1,140+', jobCount: 1140, desc: 'Nursing, paramedical, diagnostics and hospital administration staffing.', rolesHired: ['Staff Nurse', 'ICU Nurse', 'Lab Technician', 'Hospital Administrator'], skills: ['GNM / B.Sc Nursing', 'NABH protocols', 'Patient care', 'Emergency response'], order: 4 },
  { slug: 'pharma', title: 'Pharma', jobCountLabel: '780+', jobCount: 780, desc: 'Production, QA/QC, regulatory affairs and medical representative hiring.', rolesHired: ['QC Chemist', 'Production Officer', 'Regulatory Affairs Associate', 'Medical Representative'], skills: ['GMP', 'HPLC', 'Regulatory filings', 'Pharmacovigilance'], order: 5 },
  { slug: 'logistics', title: 'Logistics', jobCountLabel: '2,200+', jobCount: 2200, desc: 'Warehouse, fleet, last-mile and supply-chain planning talent.', rolesHired: ['Warehouse Supervisor', 'Fleet Manager', 'Dispatch Executive', 'Supply Chain Planner'], skills: ['WMS', 'Inventory control', 'Route planning', '3PL operations'], order: 6 },
  { slug: 'retail', title: 'Retail', jobCountLabel: '1,560+', jobCount: 1560, desc: 'Store operations, merchandising and retail leadership for organised retail chains.', rolesHired: ['Store Manager', 'Visual Merchandiser', 'Cashier', 'Area Manager'], skills: ['Store operations', 'Visual merchandising', 'POS systems', 'Shrinkage control'], order: 7 },
  { slug: 'manufacturing', title: 'Manufacturing', jobCountLabel: '1,980+', jobCount: 1980, desc: 'Plant operations, quality, maintenance and production engineering roles.', rolesHired: ['Production Supervisor', 'Maintenance Engineer', 'Quality Inspector', 'Plant Head'], skills: ['Lean manufacturing', '6 Sigma', 'CNC operations', 'Preventive maintenance'], order: 8 },
  { slug: 'aviation', title: 'Aviation', jobCountLabel: '640+', jobCount: 640, desc: 'Ground handling, cabin crew support, MRO and airport operations staffing.', rolesHired: ['Ground Staff', 'Airport Operations Executive', 'MRO Technician', 'Load Controller'], skills: ['Ground handling', 'Load planning', 'Safety regulations', 'Customer service'], order: 9 },
  { slug: 'hospitality', title: 'Hospitality', jobCountLabel: '920+', jobCount: 920, desc: 'Hotels, QSR and facility management hiring across front and back of house.', rolesHired: ['Front Office Executive', 'F&B Supervisor', 'Housekeeping Manager', 'Chef de Partie'], skills: ['Guest relations', 'F&B service', 'Housekeeping standards', 'Banquet operations'], order: 10 },
  { slug: 'sales-marketing', title: 'Sales & Marketing', jobCountLabel: '2,100+', jobCount: 2100, desc: 'Field sales, inside sales, digital marketing and brand roles.', rolesHired: ['Field Sales Executive', 'Inside Sales Manager', 'Performance Marketer', 'Brand Manager'], skills: ['B2B sales', 'Lead generation', 'Performance marketing', 'CRM'], order: 11 },
  { slug: 'edtech', title: 'EdTech', jobCountLabel: '890+', jobCount: 890, desc: 'Academic counsellors, content creators and growth talent for education companies.', rolesHired: ['Academic Counsellor', 'Content Developer', 'Growth Manager', 'Faculty'], skills: ['Counselling', 'Instructional design', 'Funnel optimisation', 'Subject expertise'], order: 12 },
] as const;

export const FAQS = [
  {
    question: 'How quickly can I expect the first shortlist of candidates?',
    answer:
      'For most roles we share the first verified shortlist within 48 hours of the intake call. Shortlists ' +
      'are pre-screened on skills, salary fit and notice period, so you are not spending interview slots on ' +
      'profiles that cannot convert.',
    audience: 'employer',
    order: 1,
  },
  {
    question: 'What is your average time to hire?',
    answer:
      'Our average is 21 days from intake to joining across the roles we close. Streamlined, high-volume ' +
      'mandates often close faster, while niche CXO searches typically take 30–45 days.',
    audience: 'employer',
    order: 2,
  },
  {
    question: 'Do you charge candidates any fee?',
    answer:
      'Never. We are paid by employers, and no candidate pays us a rupee for sourcing, shortlisting, ' +
      'interview scheduling or career guidance. If anyone asks you for money in our name, report it to ' +
      'contact@oaksphereconnect.com immediately.',
    audience: 'candidate',
    order: 3,
  },
  {
    question: 'How are candidates verified before they reach me?',
    answer:
      'Every profile passes a structured screening call, document check and reference verification. On ' +
      'request we also run formal background verification including education, previous employment and ' +
      'address checks.',
    audience: 'employer',
    order: 4,
  },
  {
    question: 'Do you offer a replacement guarantee?',
    answer:
      'Yes. If a candidate we placed exits within the guarantee period stated in your agreement, we replace ' +
      'them at no additional cost. The replacement clock starts from the original joining date.',
    audience: 'employer',
    order: 5,
  },
  {
    question: 'Which cities and regions do you cover?',
    answer:
      'We hire pan-India with active delivery in 25+ cities including Bengaluru, Pune, Mumbai, Delhi NCR, ' +
      'Hyderabad, Chennai, Kolkata, Ahmedabad, Jaipur, Indore, Coimbatore and Kochi.',
    audience: 'all',
    order: 6,
  },
  {
    question: 'Can you handle bulk requirements above 100 positions?',
    answer:
      'Yes. Bulk hiring is one of our core services. We run dedicated sourcing pods, multi-city drives and ' +
      'same-day offer desks, with a daily ramp tracker shared with your leadership team.',
    audience: 'employer',
    order: 7,
  },
  {
    question: 'How do I get started?',
    answer:
      'Share your requirement through the employers form, call +91 98605 00768, or message us on WhatsApp. ' +
      'A recruiter will call you within 1 business hour to complete a short intake and confirm the ' +
      'shortlist timeline.',
    audience: 'employer',
    order: 8,
  },
] as const;

export const TESTIMONIALS = [
  {
    quote:
      'We needed 40 support agents across two cities in a month and had already burned through two vendors. ' +
      'OAKsphere sent a screened shortlist in three days and stayed on top of joining follow-through. ' +
      'Their WhatsApp-first coordination made a real difference.',
    authorRole: 'Head of Talent Acquisition',
    company: 'Global BPO · Pune',
    rating: 5,
    order: 1,
  },
  {
    quote:
      'Their screening is genuinely calibrated. Every profile we interviewed had the right salary expectation ' +
      'and notice period, so we closed two senior engineering roles without the usual back-and-forth.',
    authorRole: 'Engineering Director',
    company: 'SaaS Product Company · Bengaluru',
    rating: 5,
    order: 2,
  },
  {
    quote:
      'We onboarded 120 hires across three cities in 21 days with a 94% joining ratio. The daily ramp tracker ' +
      'meant we always knew exactly where each candidate stood.',
    authorRole: 'VP Operations',
    company: 'Retail Chain · Pan-India',
    rating: 5,
    order: 3,
  },
] as const;

export const INSIGHTS = [
  {
    slug: 'why-shortlists-fail-salaries',
    title: 'Why 6 out of 10 shortlists fail on salary expectation',
    tag: 'Hiring playbook',
    excerpt:
      'Most rejected shortlists do not fail on skills — they fail on an uncalibrated salary band. Here is ' +
      'how to set a band that survives the interview process.',
    readMinutes: 5,
    body:
      'A shortlist that looks perfect on paper can collapse in the first screening call when the candidate ' +
      'quotes a number 30% above your band.\n\n' +
      'Fix it before sourcing begins:\n\n' +
      '1. Publish a real band, not a floor. Give the sourcing team the maximum you will actually pay, not ' +
      'the minimum you hope to pay.\n' +
      '2. Benchmark the city, not the country. Bengaluru product salaries can run 25–35% above the same ' +
      'role in Tier-2 markets.\n' +
      '3. Treat notice period as a salary issue. A 90-day notice often converts into a 15% buy-out ' +
      'expectation.\n' +
      '4. Calibrate after the first three profiles. If two of three quotes sit above the band, the band is ' +
      'wrong — not the market.\n\n' +
      'When our clients fix these four points, interview-to-offer ratios typically double within a quarter.',
  },
  {
    slug: '21-day-time-to-hire-breakdown',
    title: 'The 21-day time-to-hire, broken down day by day',
    tag: 'Operations',
    excerpt:
      'Where the 21 days actually go in a well-run recruitment process — and which three days are the ones ' +
      'that usually go missing.',
    readMinutes: 6,
    body:
      'A 21-day average is not magic; it is a sequence of tight handoffs.\n\n' +
      'Days 1–2: intake call and calibrated job description. Most delays are born here, when the brief is ' +
      'vague and every stakeholder has a different picture of the role.\n\n' +
      'Days 3–5: sourcing and first-level screening, producing a verified shortlist.\n\n' +
      'Days 6–14: interview rounds. This window is the biggest variable — every extra panel adds roughly ' +
      '1.5 days on average.\n\n' +
      'Days 15–17: offer and negotiation.\n\n' +
      'Days 18–21: joining follow-through.\n\n' +
      'The three days that usually go missing are the two after the brief, and the one between a verbal ' +
      'yes and a written offer. Protect those and 21 days is achievable for most non-leadership roles.',
  },
  {
    slug: 'whatsapp-first-hiring-india',
    title: 'WhatsApp-first hiring is not a shortcut — it is how India actually responds',
    tag: 'Candidate experience',
    excerpt:
      'Response rates on WhatsApp routinely beat email by 4–6x for frontline and mid-level hiring. Here is ' +
      'how to do it without becoming spam.',
    readMinutes: 4,
    body:
      'For frontline, sales and support roles, email is close to a dead channel. Candidates respond on ' +
      'WhatsApp within minutes and ignore email for days.\n\n' +
      'What works:\n\n' +
      '• One short message with role, city, salary range and a clear next step.\n' +
      '• Confirm interest before scheduling anything — no calendar links on first contact.\n' +
      '• Keep an audit trail. Log every message against the candidate record so no one is contacted twice by ' +
      'two different recruiters.\n' +
      '• Respect opt-outs immediately and keep data handling compliant.\n\n' +
      'Used well, WhatsApp shortens the interest-confirmation step from days to hours, which is often the ' +
      'single biggest lever on time-to-hire.',
  },
] as const;

export const SEED_COUNTS = {
  jobs: JOBS.length,
  services: SERVICES.length,
  industries: INDUSTRIES.length,
  faqs: FAQS.length,
  testimonials: TESTIMONIALS.length,
  insights: INSIGHTS.length,
};
