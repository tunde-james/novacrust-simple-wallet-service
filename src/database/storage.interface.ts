import { IdempotencyRecord } from 'src/idempotency/entities/idempotency.entity';
import { Transaction } from 'src/transaction/entities/transaction.entity';
import { Wallet } from 'src/wallet/entities/wallet.entity';

export interface IStorage {
  createWallet(this: void, wallet: Wallet): Promise<Wallet>;
  findWalletById(id: string): Promise<Wallet | null>;
  updateWalletBalance(id: string, newBalance: number): Promise<Wallet>;

  findTransactionsByWalletId(walletId: string): Promise<Transaction[]>;
  createTransaction(transaction: Transaction): Promise<Transaction>;

  executeTransfer(
    fromWalletId: string,
    toWalletId: string,
    amount: number,
    fromTransaction: Transaction,
    toTransaction: Transaction,
  ): Promise<{ fromWallet: Wallet; toWallet: Wallet }>;

  findIdempotencyRecord(key: string): Promise<IdempotencyRecord | null>;
  saveIdempotencyRecord(record: IdempotencyRecord): Promise<void>;
}

export const STORAGE_TOKEN = 'STORAGE';
