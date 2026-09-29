import {
  candidateApplicationSchema,
  employerLeadSchema,
  jobCreateSchema,
  jobListQuerySchema,
  contactMessageSchema,
  csvToArray,
  isAllowedResumeMime,
  loginSchema,
  normalizePhone,
  phoneSchema,
  settingsUpdateSchema,
  emailSchema,
} from '@oak/validators';

describe('phone normalisation', () => {
  it.each([
    ['9860500768', '+919860500768'],
    ['+91 98605 00768', '+919860500768'],
    ['919860500768', '+919860500768'],
    ['098605-00768', '+919860500768'],
    [' 9860500768 ', '+919860500768'],
  ])('normalises %s to %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each(['12345', '1234567890', 'abc', '5860500768', ''])('rejects %s', (input) => {
    expect(normalizePhone(input)).toBeNull();
  });

  it('surfaces a field error through the schema', () => {
    const result = phoneSchema.safeParse('12345');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Enter a valid 10-digit Indian mobile number');
    }
  });
});

describe('email handling', () => {
  it('trims and lowercases', () => {
    expect(emailSchema.parse('  Riya@AcmeRetail.IN ')).toBe('riya@acmeretail.in');
  });

  it('rejects malformed addresses', () => {
    expect(emailSchema.safeParse('not-an-email').success).toBe(false);
  });
});

describe('employer lead schema', () => {
  const base = {
    type: 'employer' as const,
    company: 'Acme Retail',
    name: 'Riya Sharma',
    phone: '9860500768',
    email: 'riya@acmeretail.in',
    role: 'Store Manager',
    openings: '12',
  };

  it('coerces numeric strings from form payloads', () => {
    const parsed = employerLeadSchema.parse(base);
    expect(parsed.openings).toBe(12);
    expect(parsed.phone).toBe('+919860500768');
  });

  it('requires a company name', () => {
    const result = employerLeadSchema.safeParse({ ...base, company: '' });
    expect(result.success).toBe(false);
  });

  it('rejects a filled honeypot', () => {
    expect(employerLeadSchema.safeParse({ ...base, hp: 'bot' }).success).toBe(false);
  });

  it('allows an empty honeypot field', () => {
    expect(employerLeadSchema.safeParse({ ...base, hp: '' }).success).toBe(true);
  });

  it('rejects an unrealistic opening count', () => {
    expect(employerLeadSchema.safeParse({ ...base, openings: '0' }).success).toBe(false);
  });
});

describe('job schemas', () => {
  const base = {
    title: 'Senior React Developer',
    city: 'Bengaluru',
    industry: 'IT',
    employmentType: 'full-time',
    experienceMin: 4,
    experienceMax: 7,
    salaryMin: 1_800_000,
    salaryMax: 2_800_000,
    description: 'Build the platform.',
    openings: 3,
  };

  it('applies defaults for status, currency and collections', () => {
    const parsed = jobCreateSchema.parse(base);
    expect(parsed.status).toBe('draft');
    expect(parsed.salaryCurrency).toBe('INR');
    expect(parsed.skills).toEqual([]);
    expect(parsed.responsibilities).toEqual([]);
  });

  it('splits comma separated skills', () => {
    const parsed = jobCreateSchema.parse({ ...base, skills: 'React, TypeScript , Next.js' });
    expect(parsed.skills).toEqual(['React', 'TypeScript', 'Next.js']);
  });

  it('rejects an inverted experience or salary band', () => {
    expect(jobCreateSchema.safeParse({ ...base, experienceMax: 1 }).success).toBe(false);
    expect(jobCreateSchema.safeParse({ ...base, salaryMax: 100 }).success).toBe(false);
  });

  it('rejects an invalid slug format', () => {
    expect(jobCreateSchema.safeParse({ ...base, slug: 'Not A Slug' }).success).toBe(false);
  });

  it('parses pagination and sort from query strings', () => {
    const parsed = jobListQuerySchema.parse({ page: '3', limit: '200', sort: 'salary_desc' });
    expect(parsed.page).toBe(3);
    expect(parsed.limit).toBe(50); // capped
    expect(parsed.sort).toBe('salary_desc');
  });

  it('defaults the page size and sort', () => {
    const parsed = jobListQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(12);
    expect(parsed.sort).toBe('newest');
  });
});

describe('contact message schema', () => {
  it('requires a message of at least 10 characters', () => {
    const result = contactMessageSchema.safeParse({
      name: 'Priya Nair',
      phone: '9700112233',
      email: 'priya@example.com',
      subject: 'Partnership',
      message: 'too short',
    });
    expect(result.success).toBe(false);
  });
});

describe('candidate application schema', () => {
  it('accepts empty optional strings as absent', () => {
    const parsed = candidateApplicationSchema.parse({
      fullName: 'Kavya Reddy',
      phone: '9845012345',
      email: 'kavya@example.com',
      preferredRole: 'React Developer',
      experience: '5',
      skills: '',
      message: '',
    });
    expect(parsed.skills).toBeUndefined();
    expect(parsed.message).toBeUndefined();
  });
});

describe('login schema', () => {
  it('rejects a short password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'short' }).success).toBe(false);
  });
});

describe('settings update schema', () => {
  it('accepts a deep partial patch', () => {
    const parsed = settingsUpdateSchema.parse({ stats: { activeCandidates: '9,100+' } });
    expect(parsed.stats?.activeCandidates).toBe('9,100+');
  });

  it('rejects a malformed email', () => {
    expect(settingsUpdateSchema.safeParse({ email: 'nope' }).success).toBe(false);
  });
});

describe('resume policy', () => {
  it('accepts pdf, doc and docx mime types only', () => {
    expect(isAllowedResumeMime('application/pdf')).toBe(true);
    expect(isAllowedResumeMime('application/msword')).toBe(true);
    expect(isAllowedResumeMime('application/vnd.openxmlformats-officedocument.wordprocessingml.document')).toBe(true);
    expect(isAllowedResumeMime('application/x-msdownload')).toBe(false);
    expect(isAllowedResumeMime('image/png')).toBe(false);
  });
});

describe('csvToArray', () => {
  it('handles arrays, csv strings and empty input', () => {
    expect(csvToArray().parse(['a', ' b '])).toEqual(['a', 'b']);
    expect(csvToArray().parse('a,b,,c')).toEqual(['a', 'b', 'c']);
    expect(csvToArray().parse(undefined)).toEqual([]);
  });
});
