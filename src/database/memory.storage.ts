import { Injectable } from '@nestjs/common';

import { IStorage } from './storage.interface';
import { Wallet } from 'src/wallet/entities/wallet.entity';
import { Transaction } from 'src/transaction/entities/transaction.entity';

@Injectable()
export class MemoryStorage implements IStorage {
  private wallets = new Map<string, Wallet>();
  private transactions = new Map<string, Transaction[]>();

  createWallet(wallet: Wallet): Wallet {
    const stored = new Wallet({ ...wallet });
    this.wallets.set(wallet.id, stored);

    this.transactions.set(wallet.id, []);

    return stored;
  }
}
