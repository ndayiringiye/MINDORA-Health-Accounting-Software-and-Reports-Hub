import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
const PRISMA_ERRORS: Record<string, [number, string]> = {
  P2002: [HttpStatus.CONFLICT, 'A record with this value already exists'],
  P2003: [HttpStatus.CONFLICT, 'A related record is missing or still in use'],
  P2025: [HttpStatus.NOT_FOUND, 'Record not found'],
};
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    const prismaError = this.asPrismaError(exception);
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      message =
        typeof body === 'string'
          ? body
          : ((body as { message?: string | string[] }).message ??
            exception.message);
    } else if (prismaError) {
      [status, message] = prismaError;
    } else {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
    }
    response.status(status).json({
      statusCode: status,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
  private asPrismaError(exception: unknown): [number, string] | undefined {
    if (
      exception instanceof Error &&
      exception.name === 'PrismaClientKnownRequestError'
    ) {
      return PRISMA_ERRORS[(exception as Error & { code: string }).code];
    }
    return undefined;
  }
}