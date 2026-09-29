import { apiPost, apiPostForm, type ApiResult } from './api';

export interface SubmissionResult {
  ok: true;
  id: string;
  reference: string;
  duplicate?: boolean;
  resumeUrl?: string;
}

type Values = Record<string, unknown>;

const asFormData = (values: Values, file?: File, fileField = 'resume'): FormData => {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null) continue;
    form.append(key, String(value));
  }
  if (file) form.append(fileField, file);
  return form;
};

export const submitLead = (values: Values): Promise<ApiResult<SubmissionResult>> =>
  apiPost<SubmissionResult>('/leads', values);

export const submitEmployerEnquiry = (values: Values): Promise<ApiResult<SubmissionResult>> =>
  apiPost<SubmissionResult>('/employer-enquiries', values);

export const submitContactMessage = (values: Values): Promise<ApiResult<SubmissionResult>> =>
  apiPost<SubmissionResult>('/contact-messages', values);

export const submitCandidateProfile = (
  values: Values,
  file?: File,
): Promise<ApiResult<SubmissionResult>> =>
  apiPostForm<SubmissionResult>('/candidate-applications', asFormData(values, file));

export const submitJobApplication = (
  values: Values,
  file?: File,
): Promise<ApiResult<SubmissionResult>> =>
  apiPostForm<SubmissionResult>('/applications', asFormData(values, file));
