import { Transaction } from 'src/transaction/entities/transaction.entity';
import { Wallet } from 'src/wallet/entities/wallet.entity';

export interface IStorage {
  createWallet(wallet: Wallet): Promise<Wallet>;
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
}

export const STORAGE_TOKEN = 'STORAGE';
