import { isAllowedResumeFilename, isAllowedResumeMime } from '@oak/validators';
import { memoryStorage } from 'multer';
import { RESUME_LIMITS, UnsupportedFileError } from './utils';

export const RESUME_FIELD_NAME = 'resume';

/** Memory storage keeps the buffer so it can go straight to Cloudinary. */
export const resumeMulterOptions = {
  storage: memoryStorage(),
  limits: { ...RESUME_LIMITS, files: 1 },
  fileFilter: (
    _request: unknown,
    file: Express.Multer.File,
    callback: (error: Error | null, acceptFile: boolean) => void,
  ): void => {
    if (!isAllowedResumeMime(file.mimetype) || !isAllowedResumeFilename(file.originalname)) {
      callback(new UnsupportedFileError('Only PDF, DOC or DOCX resumes are accepted'), false);
      return;
    }
    callback(null, true);
  },
};
