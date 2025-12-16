import { Inject, Injectable, Logger } from '@nestjs/common';
import { type IStorage, STORAGE_TOKEN } from 'src/database/storage.interface';
import { Transaction } from './entities/transaction.entity';

@Injectable()
export class TransactionService {
  private readonly logger = new Logger(TransactionService.name);

  constructor(@Inject(STORAGE_TOKEN) private storage: IStorage) {}

  async getTransactionsByWalletId(walletId: string): Promise<Transaction[]> {
    this.logger.log(`Fetching transactions for wallet: ${walletId}`);

    return await this.storage.findTransactionsByWalletId(walletId);
  }
}
