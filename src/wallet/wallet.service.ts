import { Inject, Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import { type IStorage, STORAGE_TOKEN } from 'src/database/storage.interface';
import { createWalletDto } from './dto/create-wallet.dto';
import { Wallet } from './entities/wallet.entity';
import { WalletNotFoundException } from 'src/common/exceptions';
import { Transaction } from 'src/transaction/entities/transaction.entity';
import { TransactionService } from 'src/transaction/transaction.service';

export interface WalletWithTransactions {
  wallet: Wallet;
  transactions: Transaction[];
}

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(
    @Inject(STORAGE_TOKEN) private storage: IStorage,
    private readonly transactionService: TransactionService,
  ) {}

  async create(dto: createWalletDto): Promise<Wallet> {
    const now = new Date();

    const wallet = new Wallet({
      id: uuidv4(),
      currency: dto.currency || 'USD',
      balance: 0,
      createdAt: now,
      updatedAt: now,
    });

    const newlyCreatedWallet = await this.storage.createWallet(wallet);
    this.logger.log(
      `Created wallet: ${newlyCreatedWallet.id} with currency: ${newlyCreatedWallet.currency}`,
    );

    return newlyCreatedWallet;
  }

  async findById(id: string): Promise<Wallet> {
    const wallet = await this.storage.findWalletById(id);

    if (!wallet) {
      this.logger.warn(`Wallet not found: ${id}`);

      throw new WalletNotFoundException(id);
    }

    return wallet;
  }

  async findByIdWithTransactions(id: string): Promise<WalletWithTransactions> {
    const wallet = await this.findById(id);
    const transactions =
      await this.transactionService.getTransactionsByWalletId(id);

    return { wallet, transactions };
  }
}
