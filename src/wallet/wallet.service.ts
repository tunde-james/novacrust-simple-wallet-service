import { Inject, Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import { type IStorage, STORAGE_TOKEN } from 'src/database/storage.interface';
import { createWalletDto } from './dto/create-wallet.dto';
import { Wallet } from './entities/wallet.entity';
import {
  InsufficientBalanceException,
  SameWalletTransferException,
  WalletNotFoundException,
} from 'src/common/exceptions';
import {
  Transaction,
  TransactionType,
} from 'src/transaction/entities/transaction.entity';
import { TransactionService } from 'src/transaction/transaction.service';
import { FundWalletDto } from './dto/fund-wallet.dto';
import {
  convertToLowestUnit,
  toDisplayAmount,
} from 'src/common/utils/money.utils';
import { TransferDto } from './dto/transfer.dto';

export interface WalletWithTransactions {
  wallet: Wallet;
  transactions: Transaction[];
}

export interface TransferResult {
  fromWallet: Wallet;
  toWallet: Wallet;
  transaction: {
    id: string;
    amount: number;
    createdAt: Date;
  };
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

  async fundWallet(
    walletId: string,
    dto: FundWalletDto,
    idempotencyKey?: string,
  ): Promise<WalletWithTransactions> {
    const wallet = await this.findById(walletId);

    const amountInLowestUnits = convertToLowestUnit(dto.amount);

    const newBalance = wallet.balance + amountInLowestUnits;

    const updatedWallet = await this.storage.updateWalletBalance(
      walletId,
      newBalance,
    );

    const transaction = await this.transactionService.createTransaction({
      walletId,
      type: TransactionType.FUND,
      amount: amountInLowestUnits,
      idempotencyKey,
      description: `Funded wallet with ${dto.amount} ${wallet.currency},`,
    });

    this.logger.log(
      `Funded wallet ${walletId}: +${dto.amount} ${wallet.currency}, ` +
        `transaction ID: ${transaction.id}, ` +
        `new balance: ${toDisplayAmount(newBalance)}`,
    );

    const transactions =
      await this.transactionService.getTransactionsByWalletId(walletId);

    return { wallet: updatedWallet, transactions };
  }

  async transferFund(
    dto: TransferDto,
    idempotencyKey?: string,
  ): Promise<TransferResult> {
    const { fromWalletId, toWalletId, amount } = dto;

    if (fromWalletId === toWalletId) {
      throw new SameWalletTransferException(fromWalletId);
    }

    const fromWallet = await this.findById(fromWalletId);

    const amountInLowestUnits = convertToLowestUnit(amount);

    if (fromWallet.balance < amountInLowestUnits) {
      throw new InsufficientBalanceException(
        fromWalletId,
        toDisplayAmount(fromWallet.balance),
        amount,
      );
    }

    const transactionId = uuidv4();
    const now = new Date();

    const fromTransaction = new Transaction({
      id: transactionId,
      walletId: fromWalletId,
      type: TransactionType.TRANSFER_OUT,
      amount: amountInLowestUnits,
      relatedWalletId: toWalletId,
      idempotencyKey,
      description: `Transfer to wallet ${toWalletId}`,
      createdAt: now,
    });

    const toTransaction = new Transaction({
      id: uuidv4(),
      walletId: toWalletId,
      type: TransactionType.TRANSFER_IN,
      amount: amountInLowestUnits,
      relatedWalletId: fromWalletId,
      idempotencyKey: idempotencyKey ? `${idempotencyKey}-receive` : null,
      description: `Transfer from wallet ${fromWalletId}`,
      createdAt: now,
    });

    const result = await this.storage.executeTransfer(
      fromWalletId,
      toWalletId,
      amountInLowestUnits,
      fromTransaction,
      toTransaction,
    );

    this.logger.log(
      `Transferred ${amount} ${fromWallet.currency} from ${fromWalletId} to ${toWalletId} `,
    );

    return {
      fromWallet: result.fromWallet,
      toWallet: result.toWallet,
      transaction: {
        id: transactionId,
        amount: amountInLowestUnits,
        createdAt: now,
      },
    };
  }
}
