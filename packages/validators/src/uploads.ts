export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB per spec §6

export const ALLOWED_RESUME_MIME = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const ALLOWED_RESUME_EXT = ['.pdf', '.doc', '.docx'] as const;

export const MAX_RESUME_LABEL = '5MB';

export const isAllowedResumeMime = (mime: string): boolean =>
  (ALLOWED_RESUME_MIME as readonly string[]).includes(mime);

export const isAllowedResumeFilename = (filename: string): boolean =>
  (ALLOWED_RESUME_EXT as readonly string[]).some((ext) => filename.toLowerCase().endsWith(ext));
