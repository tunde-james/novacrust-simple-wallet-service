import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { WalletServiceException } from '../exceptions';

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  timestamp: string;
  path: string;
}

interface ErrorDetails {
  status: number;
  errorCode: string;
  message: string;
  details?: Record<string, any>;
}

interface HttpExceptionResponse {
  error?: string;
  message: string | string[];
  details?: Record<string, any>;
  statusCode?: number;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const errorDetails = this.extractErrorDetails(exception);

    this.logError(request, errorDetails);

    const errorResponse = this.buildErrorResponse(request, errorDetails);

    response.status(errorDetails.status).json(errorResponse);
  }

  private extractErrorDetails(exception: unknown): ErrorDetails {
    if (exception instanceof WalletServiceException) {
      return {
        status: exception.getStatus(),
        errorCode: exception.errorCode,
        message: exception.message,
        details: exception.details,
      };
    }

    if (exception instanceof HttpException) {
      return this.handleHttpException(exception);
    }

    if (exception instanceof Error) {
      this.logger.error(
        `Unhandled error: ${exception.message}`,
        exception.stack,
      );

      return {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        errorCode: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      };
    }

    this.logger.error('Unknown exception type', exception);

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      errorCode: 'UNKNOWN_ERROR',
      message: 'An unknown error occurred',
    };
  }

  private handleHttpException(exception: HttpException): ErrorDetails {
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    if (typeof exceptionResponse !== 'object') {
      return {
        status,
        errorCode: 'HTTP_ERROR',
        message: exceptionResponse,
      };
    }

    const resp = exceptionResponse as HttpExceptionResponse;
    return {
      status,
      errorCode: resp.error || 'HTTP_ERROR',
      message: Array.isArray(resp.message)
        ? resp.message.join(', ')
        : resp.message,
      details: resp.details,
    };
  }

  private logError(request: Request, errorDetails: ErrorDetails): void {
    const { status, errorCode, message } = errorDetails;
    const logMessage = `${request.method} ${request.url} - ${status}`;
    const context = { errorCode, message };

    if (status >= 500) {
      this.logger.error(logMessage, context);
    } else {
      this.logger.warn(logMessage, context);
    }
  }

  private buildErrorResponse(
    request: Request,
    errorDetails: ErrorDetails,
  ): ErrorResponse {
    return {
      success: false,
      error: {
        code: errorDetails.errorCode,
        message: errorDetails.message,
        ...(errorDetails.details && { details: errorDetails.details }),
      },
      timestamp: new Date().toISOString(),
      path: request.url,
    };
  }
}
