import { Inject, Injectable, Logger } from '@nestjs/common';

import { type IStorage, STORAGE_TOKEN } from 'src/database/storage.interface';
import { IdempotencyRecord } from './entities/idempotency.entity';

@Injectable()
export class IdempotencyService {
  private readonly logger = new Logger(IdempotencyService.name);

  constructor(@Inject(STORAGE_TOKEN) private storage: IStorage) {}

  async findByKey(key: string): Promise<IdempotencyRecord | null> {
    return await this.storage.findIdempotencyRecord(key);
  }

  async saveRecord(
    key: string,
    responseBody: any,
    statusCode: number,
  ): Promise<void> {
    const record = new IdempotencyRecord({
      key,
      responseBody: JSON.stringify(responseBody),
      statusCode,
      createdAt: new Date(),
    });

    await this.storage.saveIdempotencyRecord(record);

    this.logger.log(`Saved idempotency record for key: ${key}`);
  }
}
