import { Module } from '@nestjs/common';

import { WalletService } from './wallet.service';
import { WalletController } from './wallet.controller';
import { TransactionService } from 'src/transaction/transaction.service';
import { IdempotencyModule } from 'src/idempotency/idempotency.module';
import { TransactionModule } from 'src/transaction/transaction.module';

@Module({
  imports: [TransactionModule, IdempotencyModule],
  controllers: [WalletController],
  providers: [WalletService, TransactionService],
  exports: [WalletService],
})
export class WalletModule {}
