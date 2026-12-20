import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';

export interface ErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Http');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();

    let status = 500;
    let code = 'INTERNAL_ERROR';
    let message = 'Unexpected error';
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const payload = exception.getResponse() as {
        message?: string | string[];
        code?: string;
        details?: unknown;
      };
      message = Array.isArray(payload.message) ? payload.message.join('; ') : (payload.message ?? 'Request failed');
      code = payload.code ?? `HTTP_${status}`;
      details = payload.details;
    } else if (exception instanceof Error) {
      // Real fault: log the stack so a 500 is diagnosable instead of opaque.
      this.logger.error(exception.message, exception.stack);
      details = { stack: process.env.NODE_ENV === 'production' ? undefined : exception.stack };
    } else {
      this.logger.error('Non-error thrown', JSON.stringify(exception));
      details = { thrown: String(exception) };
    }

    const body: ErrorBody = { error: { code, message, ...(details ? { details } : {}) } };

    if (process.env.DEBUG_ERRORS === 'true') {
      console.error('DEBUG', JSON.stringify(body));
    }

    res.status(status).json(body);
  }
}
