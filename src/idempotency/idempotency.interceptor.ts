import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { Request, Response } from 'express';

import { IdempotencyService } from './idempotency.service';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  private readonly logger = new Logger(IdempotencyInterceptor.name);

  constructor(private readonly idempotencyService: IdempotencyService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const idempotencyKey = request.headers['idempotency-key'] as string;

    if (!idempotencyKey) {
      return next.handle();
    }

    this.logger.log(`Received idempotency key: ${idempotencyKey}`);
    const existingRecord =
      await this.idempotencyService.findByKey(idempotencyKey);

    if (existingRecord) {
      this.logger.log(`Returning cached response for key: ${idempotencyKey}`);
      response.status(existingRecord.statusCode);
      return of(JSON.parse(existingRecord.responseBody));
    }

    return next.handle().pipe(
      mergeMap(async (responseBody: unknown) => {
        try {
          await this.idempotencyService.saveRecord(
            idempotencyKey,
            responseBody,
            response.statusCode,
          );
        } catch (err) {
          this.logger.error(
            `Failed to save idempotency record for ${idempotencyKey}`,
            err instanceof Error ? err.stack : String(err),
          );
        }

        return responseBody;
      }),
    );
  }
}
