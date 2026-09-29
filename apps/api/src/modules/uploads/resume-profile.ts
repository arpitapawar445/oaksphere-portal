import { normalizePhone } from '@oak/validators';

export interface ResumeProfile {
  fullName?: string;
  email?: string;
  /** Canonical `+91XXXXXXXXXX`. */
  phone?: string;
  preferredRole?: string;
  /** Whole years. */
  experience?: number;
  currentCity?: string;
  /** Comma-separated, form-ready. */
  skills?: string;
  /** Which keys were filled, so the UI can say what it did. */
  found: string[];
}

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_CANDIDATE_RE = /(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g;
const EXPERIENCE_RE = /(\d{1,2})\s*\+?\s*(years?|yrs?)\b/gi;

const GENERIC_LINES = /resume|curriculum|vitae|biodata|profile|contact|address|phone|mobile|e-?mail/i;

/** Canonical display name -> matchers tried in order. */
const SKILLS: Array<{ label: string; matchers: RegExp[] }> = [
  { label: 'React', matchers: [/\breact(\.js)?\b/i] },
  { label: 'TypeScript', matchers: [/\btypescript\b/i, /\bts\b/] },
  { label: 'JavaScript', matchers: [/\bjavascript\b/i, /\bjs\b/] },
  { label: 'Next.js', matchers: [/\bnext(\.js)?\b/i] },
  { label: 'Node.js', matchers: [/\bnode(\.js)?\b/i] },
  { label: 'Express', matchers: [/\bexpress(\.js)?\b/i] },
  { label: 'NestJS', matchers: [/\bnestjs?\b/i] },
  { label: 'Angular', matchers: [/\bangular\b/i] },
  { label: 'Vue.js', matchers: [/\bvue(\.js)?\b/i] },
  { label: 'Redux', matchers: [/\bredux\b/i] },
  { label: 'HTML', matchers: [/\bhtml5?\b/i] },
  { label: 'CSS', matchers: [/\bcss3?\b/i] },
  { label: 'Tailwind CSS', matchers: [/\btailwind\b/i] },
  { label: 'Python', matchers: [/\bpython\b/i] },
  { label: 'Java', matchers: [/\bjava\b(?!script)/i] },
  { label: 'C++', matchers: [/\bc\+\+\b/i] },
  { label: 'C#', matchers: [/\bc#\b/i] },
  { label: 'Go', matchers: [/\bgolang\b/i, /\bgo\b/] },
  { label: 'Rust', matchers: [/\brust\b/i] },
  { label: 'PHP', matchers: [/\bphp\b/i] },
  { label: 'SQL', matchers: [/\bsql\b/i, /\bmysql\b/i, /\bpostgresql\b/i, /\bpostgres\b/i] },
  { label: 'MongoDB', matchers: [/\bmongo(db)?\b/i] },
  { label: 'GraphQL', matchers: [/\bgraphql\b/i] },
  { label: 'REST APIs', matchers: [/\brest(ful)?(\s+api)?s?\b/i] },
  { label: 'Git', matchers: [/\bgit(hub|lab)?\b/i] },
  { label: 'Docker', matchers: [/\bdocker\b/i] },
  { label: 'Kubernetes', matchers: [/\bkubernetes\b/i, /\bk8s\b/i] },
  { label: 'AWS', matchers: [/\baws\b/i, /amazon web services/i] },
  { label: 'Azure', matchers: [/\bazure\b/i] },
  { label: 'GCP', matchers: [/\bgcp\b/i, /google cloud/i] },
  { label: 'Jenkins', matchers: [/\bjenkins\b/i] },
  { label: 'Selenium', matchers: [/\bselenium\b/i] },
  { label: 'Manual Testing', matchers: [/\bmanual testing\b/i] },
  { label: 'Automation Testing', matchers: [/\bautomation testing\b/i, /\btest automation\b/i] },
  { label: 'SAP', matchers: [/\bsap\b/i] },
  { label: 'Salesforce', matchers: [/\bsalesforce\b/i] },
  { label: 'Tally', matchers: [/\btally\b/i] },
  { label: 'Advanced Excel', matchers: [/\b(advanced\s+)?excel\b/i, /\bms\s+excel\b/i] },
  { label: 'Digital Marketing', matchers: [/\bdigital marketing\b/i] },
  { label: 'SEO', matchers: [/\bseo\b/i] },
  { label: 'Content Writing', matchers: [/\bcontent writing\b/i] },
  { label: 'Recruitment', matchers: [/\brecruit(ment|ing|er)?\b/i, /\btalent acquisition\b/i] },
  { label: 'HR Operations', matchers: [/\bhr\b/i, /\bhuman resources\b/i] },
  { label: 'Payroll', matchers: [/\bpayroll\b/i] },
  { label: 'Customer Support', matchers: [/\bcustomer\s+(support|service|care)\b/i] },
  { label: 'BPO', matchers: [/\bbpo\b/i] },
  { label: 'Voice Process', matchers: [/\bvoice\b/i] },
  { label: 'Chat Support', matchers: [/\bchat\s+support\b/i] },
  { label: 'Collections', matchers: [/\bcollections?\b/i] },
  { label: 'Banking', matchers: [/\bbanking\b/i] },
  { label: 'Insurance', matchers: [/\binsurance\b/i] },
  { label: 'Nursing', matchers: [/\bnurs(e|ing)\b/i] },
  { label: 'Pharma', matchers: [/\bpharma\b/i, /\bpharmaceutical\b/i] },
  { label: 'Logistics', matchers: [/\blogistics?\b/i, /\bsupply chain\b/i] },
  { label: 'Warehouse', matchers: [/\bwarehouse\b/i] },
  { label: 'Retail', matchers: [/\bretail\b/i] },
  { label: 'Hospitality', matchers: [/\bhospitality\b/i] },
  { label: 'Housekeeping', matchers: [/\bhousekeeping\b/i] },
  { label: 'Manufacturing', matchers: [/\bmanufacturing\b/i] },
  { label: 'Quality Assurance', matchers: [/\b(qa|qc|quality\s+(assurance|control))\b/i] },
  { label: 'Accounting', matchers: [/\baccount(ing|ant)?\b/i] },
  { label: 'Data Entry', matchers: [/\bdata entry\b/i] },
  { label: 'Telecalling', matchers: [/\btelecal(ling|ler)\b/i] },
  { label: 'Field Sales', matchers: [/\bfield sales\b/i] },
];

const CITIES: Array<{ label: string; matchers: RegExp[] }> = [
  { label: 'Mumbai', matchers: [/\bmumbai\b/i, /\bbombay\b/i] },
  { label: 'Pune', matchers: [/\bpune\b/i, /\bpoona\b/i] },
  { label: 'Bengaluru', matchers: [/\bbengaluru\b/i, /\bbangalore\b/i] },
  { label: 'Hyderabad', matchers: [/\bhyderabad\b/i, /\bsecunderabad\b/i] },
  { label: 'Delhi NCR', matchers: [/\bdelhi\b/i, /\bnew delhi\b/i, /\bncr\b/i] },
  { label: 'Noida', matchers: [/\bnoida\b/i] },
  { label: 'Gurugram', matchers: [/\bgurugram\b/i, /\bgurgaon\b/i] },
  { label: 'Chennai', matchers: [/\bchennai\b/i, /\bmadras\b/i] },
  { label: 'Kolkata', matchers: [/\bkolkata\b/i, /\bcalcutta\b/i] },
  { label: 'Ahmedabad', matchers: [/\bahmedabad\b/i] },
  { label: 'Jaipur', matchers: [/\bjaipur\b/i] },
  { label: 'Surat', matchers: [/\bsurat\b/i] },
  { label: 'Lucknow', matchers: [/\blucknow\b/i] },
  { label: 'Kanpur', matchers: [/\bkanpur\b/i] },
  { label: 'Nagpur', matchers: [/\bnagpur\b/i] },
  { label: 'Indore', matchers: [/\bindore\b/i] },
  { label: 'Bhopal', matchers: [/\bbhopal\b/i] },
  { label: 'Patna', matchers: [/\bpatna\b/i] },
  { label: 'Vadodara', matchers: [/\bvadodara\b/i, /\bbaroda\b/i] },
  { label: 'Coimbatore', matchers: [/\bcoimbatore\b/i] },
  { label: 'Kochi', matchers: [/\bkochi\b/i, /\bcochin\b/i] },
  { label: 'Thiruvananthapuram', matchers: [/\bthiruvananthapuram\b/i, /\btrivandrum\b/i] },
  { label: 'Bhubaneswar', matchers: [/\bbhubaneswar\b/i] },
  { label: 'Chandigarh', matchers: [/\bchandigarh\b/i] },
  { label: 'Mysuru', matchers: [/\bmysuru\b/i, /\bmysore\b/i] },
  { label: 'Nashik', matchers: [/\bnashik\b/i] },
  { label: 'Aurangabad', matchers: [/\baurangabad\b/i, /\bsambhajinagar\b/i] },
  { label: 'Thane', matchers: [/\bthane\b/i] },
  { label: 'Faridabad', matchers: [/\bfaridabad\b/i] },
  { label: 'Ghaziabad', matchers: [/\bghaziabad\b/i] },
  { label: 'Ludhiana', matchers: [/\bludhiana\b/i] },
  { label: 'Amritsar', matchers: [/\bamritsar\b/i] },
  { label: 'Jalandhar', matchers: [/\bjalandhar\b/i] },
  { label: 'Agra', matchers: [/\bagra\b/i] },
  { label: 'Meerut', matchers: [/\bmeerut\b/i] },
  { label: 'Varanasi', matchers: [/\bvaranasi\b/i, /\bbanaras\b/i] },
  { label: 'Prayagraj', matchers: [/\bprayagraj\b/i, /\ballahabad\b/i] },
  { label: 'Ranchi', matchers: [/\branchi\b/i] },
  { label: 'Raipur', matchers: [/\braipur\b/i] },
  { label: 'Guwahati', matchers: [/\bguwahati\b/i] },
  { label: 'Vijayawada', matchers: [/\bvijayawada\b/i] },
  { label: 'Visakhapatnam', matchers: [/\bvisakhapatnam\b/i, /\bvizag\b/i] },
  { label: 'Madurai', matchers: [/\bmadurai\b/i] },
  { label: 'Salem', matchers: [/\bsalem\b/i] },
  { label: 'Kota', matchers: [/\bkota\b/i] },
  { label: 'Jodhpur', matchers: [/\bjodhpur\b/i] },
  { label: 'Rajkot', matchers: [/\brajkot\b/i] },
  { label: 'Jabalpur', matchers: [/\bjabalpur\b/i] },
  { label: 'Gwalior', matchers: [/\bgwalior\b/i] },
];

const ROLE_RE =
  /\b((senior|sr|junior|jr|lead|assistant|associate)\s+)?(software\s+|react\s+|frontend\s+|backend\s+|full\s*stack\s+|customer\s+|technical\s+|branch\s+|plant\s+|warehouse\s+|store\s+)?(developer|engineer|manager|executive|analyst|designer|consultant|specialist|associate|lead|nurse|accountant|supervisor|representative|officer|coordinator|technician|operator|driver)\b/i;

const toTitleCase = (value: string): string =>
  value
    .toLowerCase()
    .split(/\s+/)
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(' ');

/**
 * Best-effort profile out of resume text. Pure function — no I/O, no DB —
 * so it is unit-testable and can never corrupt stored data. Anything it cannot
 * find is simply omitted; the form stays fully editable.
 */
export const extractProfileFromResumeText = (rawText: string): ResumeProfile => {
  const profile: ResumeProfile = { found: [] };
  const text = rawText.slice(0, 60_000);
  if (!text.trim()) return profile;

  const email = text.match(EMAIL_RE)?.[0];
  if (email) {
    profile.email = email.toLowerCase();
    profile.found.push('email');
  }

  for (const candidate of text.match(PHONE_CANDIDATE_RE) ?? []) {
    const normalised = normalizePhone(candidate);
    if (normalised) {
      profile.phone = normalised;
      profile.found.push('phone');
      break;
    }
  }

  const years: number[] = [];
  for (const match of text.matchAll(EXPERIENCE_RE)) {
    const value = Number(match[1]);
    if (value >= 0 && value <= 35) years.push(value);
  }
  if (years.length) {
    profile.experience = Math.max(...years);
    profile.found.push('experience');
  }

  const skills = SKILLS.filter(({ matchers }) => matchers.some((re) => re.test(text))).map(
    ({ label }) => label,
  );
  if (skills.length) {
    profile.skills = skills.slice(0, 20).join(', ');
    profile.found.push('skills');
  }

  // The current city is usually at the top of the resume — the earliest
  // mentioned city wins, not the order of this list.
  let bestCity: string | undefined;
  let bestIndex = Number.POSITIVE_INFINITY;
  for (const { label, matchers } of CITIES) {
    for (const re of matchers) {
      const flags = re.flags.includes('g') ? re.flags : `${re.flags}g`;
      for (const match of text.matchAll(new RegExp(re.source, flags))) {
        const index = match.index ?? Number.POSITIVE_INFINITY;
        if (index < bestIndex) {
          bestIndex = index;
          bestCity = label;
        }
      }
    }
  }
  if (bestCity) {
    profile.currentCity = bestCity;
    profile.found.push('currentCity');
  }

  const lines = text
    .split('\n')
    .map((line) => line.trim().replace(/\s{2,}/g, ' '))
    .filter((line) => line.length > 1)
    .slice(0, 12);

  for (const line of lines) {
    if (line.length > 60 || GENERIC_LINES.test(line) || EMAIL_RE.test(line) || /\d/.test(line)) {
      continue;
    }
    const words = line.replace(/[^A-Za-z\s.'-]/g, '').trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2 && words.length <= 4 && words.every((w) => /^[A-Za-z][A-Za-z.'-]*$/.test(w))) {
      profile.fullName = line === line.toUpperCase() ? toTitleCase(line) : line;
      profile.found.push('fullName');
      break;
    }
  }

  for (const line of lines) {
    const role = line.match(ROLE_RE)?.[0];
    if (role && line.length <= 80) {
      profile.preferredRole = toTitleCase(role.trim());
      profile.found.push('preferredRole');
      break;
    }
  }

  return profile;
};
