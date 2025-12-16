import { Inject, Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import { type IStorage, STORAGE_TOKEN } from 'src/database/storage.interface';
import { Transaction, TransactionType } from './entities/transaction.entity';

@Injectable()
export class TransactionService {
  private readonly logger = new Logger(TransactionService.name);

  constructor(@Inject(STORAGE_TOKEN) private storage: IStorage) {}

  async getTransactionsByWalletId(walletId: string): Promise<Transaction[]> {
    this.logger.log(`Fetching transactions for wallet: ${walletId}`);

    return await this.storage.findTransactionsByWalletId(walletId);
  }

  async createTransaction(params: {
    walletId: string;
    type: TransactionType;
    amount: number;
    relatedWalletId?: string;
    idempotencyKey?: string;
    description?: string;
  }): Promise<Transaction> {
    const transaction = new Transaction({
      id: uuidv4(),
      walletId: params.walletId,
      type: params.type,
      amount: params.amount,
      relatedWalletId: params.relatedWalletId || null,
      idempotencyKey: params.idempotencyKey || null,
      description: params.description || null,
      createdAt: new Date(),
    });

    this.logger.log(
      `Creating ${params.type} transaction: ${transaction.id} for wallet: ${params.walletId}`,
    );

    return await this.storage.createTransaction(transaction);
  }
}
