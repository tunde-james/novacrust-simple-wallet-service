/* eslint-disable @typescript-eslint/require-await */
import { Injectable } from '@nestjs/common';

import { IStorage } from './storage.interface';
import { Wallet } from 'src/wallet/entities/wallet.entity';
import { Transaction } from 'src/transaction/entities/transaction.entity';
import { IdempotencyRecord } from 'src/idempotency/entities/idempotency.entity';

@Injectable()
export class MemoryStorage implements IStorage {
  private wallets = new Map<string, Wallet>();
  private transactions = new Map<string, Transaction[]>();
  private idempotencyRecords = new Map<string, IdempotencyRecord>();

  async createWallet(wallet: Wallet): Promise<Wallet> {
    const stored = new Wallet({ ...wallet });
    this.wallets.set(wallet.id, stored);

    this.transactions.set(wallet.id, []);

    return stored;
  }

  async findWalletById(id: string): Promise<Wallet | null> {
    const wallet = this.wallets.get(id);
    if (!wallet) return null;

    return new Wallet({ ...wallet });
  }

  async updateWalletBalance(id: string, newBalance: number): Promise<Wallet> {
    const wallet = this.wallets.get(id);
    if (!wallet) {
      throw new Error(`Wallet ${id} not found`);
    }

    wallet.balance = newBalance;
    wallet.updatedAt = new Date();

    return new Wallet({ ...wallet });
  }

  async findTransactionsByWalletId(walletId: string): Promise<Transaction[]> {
    const transactions = this.transactions.get(walletId) || [];

    return transactions
      .map((transaction) => new Transaction({ ...transaction }))
      .sort((txA, txB) => txB.createdAt.getTime() - txA.createdAt.getTime());
  }

  async createTransaction(transaction: Transaction): Promise<Transaction> {
    const stored = new Transaction({ ...transaction });

    const walletTransactions =
      this.transactions.get(transaction.walletId) || [];
    walletTransactions.push(stored);
    this.transactions.set(transaction.walletId, walletTransactions);

    return stored;
  }

  async executeTransfer(
    fromWalletId: string,
    toWalletId: string,
    amount: number,
    fromTransaction: Transaction,
    toTransaction: Transaction,
  ): Promise<{ fromWallet: Wallet; toWallet: Wallet }> {
    const fromWallet = this.wallets.get(fromWalletId);
    const toWallet = this.wallets.get(toWalletId);

    if (!fromWallet || !toWallet) {
      throw new Error('Wallet not found');
    }

    if (fromWallet.balance < amount) {
      throw new Error('Insufficient balance');
    }

    fromWallet.balance -= amount;
    fromWallet.updatedAt = new Date();

    toWallet.balance += amount;
    toWallet.updatedAt = new Date();

    await this.createTransaction(fromTransaction);
    await this.createTransaction(toTransaction);

    return {
      fromWallet: new Wallet({ ...fromWallet }),
      toWallet: new Wallet({ ...toWallet }),
    };
  }

  async findIdempotencyRecord(key: string): Promise<IdempotencyRecord | null> {
    const record = this.idempotencyRecords.get(key);
    if (!record) return null;

    return new IdempotencyRecord({ ...record });
  }

  async saveIdempotencyRecord(record: IdempotencyRecord): Promise<void> {
    this.idempotencyRecords.set(
      record.key,
      new IdempotencyRecord({ ...record }),
    );
  }
}
