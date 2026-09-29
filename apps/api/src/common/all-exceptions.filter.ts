import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { MulterError } from 'multer';
import { Error as MongooseError } from 'mongoose';
import { Response } from 'express';
import { MAX_RESUME_LABEL } from '@oak/validators';

interface NormalisedError {
  statusCode: number;
  message: string;
  errors?: unknown;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<{ method: string; originalUrl: string }>();

    const normalised = this.normalise(exception);

    if (normalised.statusCode >= 500) {
      this.logger.error(
        `${request.method} ${request.originalUrl} → ${normalised.statusCode}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(normalised.statusCode).json({
      ok: false,
      statusCode: normalised.statusCode,
      message: normalised.message,
      ...(normalised.errors ? { errors: normalised.errors } : {}),
      path: request.originalUrl,
    });
  }

  private normalise(exception: unknown): NormalisedError {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();

      if (typeof body === 'string') {
        return { statusCode: status, message: body };
      }

      const payload = body as Record<string, unknown>;
      const message = payload.message;
      return {
        statusCode: status,
        message: Array.isArray(message)
          ? message.join(', ')
          : typeof message === 'string'
            ? message
            : exception.message,
        errors: payload.errors,
      };
    }

    if (exception instanceof MulterError) {
      if (exception.code === 'LIMIT_FILE_SIZE') {
        return {
          statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
          message: `Resume must be ${MAX_RESUME_LABEL} or smaller`,
        };
      }
      return { statusCode: HttpStatus.BAD_REQUEST, message: `Upload failed: ${exception.message}` };
    }

    if (exception instanceof MongooseError.ValidationError) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Validation failed',
        errors: Object.values(exception.errors).map((e) => ({ path: e.path, message: e.message })),
      };
    }

    if (typeof exception === 'object' && exception !== null && (exception as { code?: number }).code === 11000) {
      return {
        statusCode: HttpStatus.CONFLICT,
        message: 'This record already exists',
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Something went wrong on our end. Please try again.',
    };
  }
}
