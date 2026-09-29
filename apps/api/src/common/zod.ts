import { ArgumentMetadata, BadRequestException, PipeTransform } from '@nestjs/common';
import { FieldError, formatZodError } from '@oak/validators';
import { ZodError, ZodSchema, z } from 'zod';

export { formatZodError };
export type { FieldError };

/**
 * Validates and *replaces* the incoming value with the parsed result, so
 * handlers receive normalised data (e.g. `+919860500768`, lowercase email).
 */
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown, _metadata: ArgumentMetadata) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: formatZodError(result.error),
      });
    }
    return result.data;
  }
}

export const Zod = (schema: ZodSchema) => new ZodValidationPipe(schema);

export const zodErrorResponse = (error: ZodError) => ({
  message: 'Validation failed',
  errors: formatZodError(error),
});

/** Used by services that validate outside the pipe (e.g. merged multipart bodies). */
export const parseOrThrow = <T extends ZodSchema>(schema: T, value: unknown): z.infer<T> => {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new BadRequestException(zodErrorResponse(result.error));
  }
  return result.data;
};
