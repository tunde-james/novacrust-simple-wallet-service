import { Global, Module } from '@nestjs/common';

import { MemoryStorage } from './memory.storage';
import { STORAGE_TOKEN } from './storage.interface';

@Global()
@Module({
  providers: [
    {
      provide: STORAGE_TOKEN,
      useClass: MemoryStorage,
    },
  ],
  exports: [STORAGE_TOKEN],
})
export class DatabaseModule {}
