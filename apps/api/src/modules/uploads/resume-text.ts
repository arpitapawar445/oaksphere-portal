import mammoth from 'mammoth';
import pdf from 'pdf-parse';

/** Never feed more than this into the parser — resumes are small, pastes are not. */
const MAX_TEXT_CHARS = 60_000;

const looksPdf = (file: Express.Multer.File): boolean =>
  file.mimetype === 'application/pdf' || /\.pdf$/i.test(file.originalname);

const looksDocx = (file: Express.Multer.File): boolean =>
  file.mimetype ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
  /\.docx$/i.test(file.originalname);

/**
 * Raw text out of an uploaded resume buffer. Returns `null` for legacy `.doc`
 * binaries (no dependency-free reader) and for empty results — the caller then
 * falls back to manual entry instead of failing the request.
 */
export const extractResumeText = async (file: Express.Multer.File): Promise<string | null> => {
  let text = '';

  if (looksPdf(file)) {
    const parsed = await pdf(file.buffer);
    text = parsed?.text ?? '';
  } else if (looksDocx(file)) {
    const parsed = await mammoth.extractRawText({ buffer: file.buffer });
    text = parsed?.value ?? '';
  } else {
    // Legacy .doc — stored fine by the upload flow, just not machine-readable here.
    return null;
  }

  const cleaned = text.replace(/\r/g, '').trim().slice(0, MAX_TEXT_CHARS);
  return cleaned.length ? cleaned : null;
};
