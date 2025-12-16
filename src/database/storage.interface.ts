import { Transaction } from 'src/transaction/entities/transaction.entity';
import { Wallet } from 'src/wallet/entities/wallet.entity';

export interface IStorage {
  createWallet(wallet: Wallet): Promise<Wallet>;
  findWalletById(id: string): Promise<Wallet | null>;
  updateWalletBalance(id: string, newBalance: number): Promise<Wallet>;

  findTransactionsByWalletId(walletId: string): Promise<Transaction[]>;
  createTransaction(transaction: Transaction): Promise<Transaction>;
}

export const STORAGE_TOKEN = 'STORAGE';
