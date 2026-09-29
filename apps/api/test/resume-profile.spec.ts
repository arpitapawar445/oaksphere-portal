import { extractProfileFromResumeText } from '../src/modules/uploads/resume-profile';

const SAMPLE = `ARPITA PAWAR
Bengaluru, Karnataka | +91 98450 12345 | arpita.pawar@example.com

Senior React Developer with 5 years of experience building web platforms.
Skilled in React, TypeScript, Next.js, Node.js, MongoDB and AWS.
Previously Customer Support Executive (2 years) in a Pune BPO.
`;

describe('extractProfileFromResumeText', () => {
  it('pulls name, email, phone, city, experience, role and skills', () => {
    const profile = extractProfileFromResumeText(SAMPLE);
    expect(profile.fullName).toBe('Arpita Pawar');
    expect(profile.email).toBe('arpita.pawar@example.com');
    expect(profile.phone).toBe('+919845012345');
    expect(profile.currentCity).toBe('Bengaluru');
    expect(profile.experience).toBe(5);
    expect(profile.preferredRole).toBe('Senior React Developer');
    expect(profile.skills).toContain('React');
    expect(profile.skills).toContain('TypeScript');
    expect(profile.found).toEqual(
      expect.arrayContaining(['fullName', 'email', 'phone', 'experience', 'skills']),
    );
  });

  it('returns an empty profile instead of throwing on blank input', () => {
    expect(extractProfileFromResumeText('   ')).toEqual({ found: [] });
  });

  it('rejects bad phone numbers and impossible experience', () => {
    const profile = extractProfileFromResumeText('Ravi Kumar\ncall 12345\n99 years old');
    expect(profile.phone).toBeUndefined();
    expect(profile.experience).toBeUndefined();
    expect(profile.fullName).toBe('Ravi Kumar');
  });

  it('matches Lucknow and normalises an all-caps name', () => {
    const profile = extractProfileFromResumeText('VIKRAM SINGH\nLucknow\nvikram.s@example.com');
    expect(profile.fullName).toBe('Vikram Singh');
    expect(profile.currentCity).toBe('Lucknow');
  });
});
