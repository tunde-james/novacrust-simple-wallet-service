import { Inject, Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import { type IStorage, STORAGE_TOKEN } from 'src/database/storage.interface';
import { createWalletDto } from './dto/create-wallet.dto';
import { Wallet } from './entities/wallet.entity';

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(@Inject(STORAGE_TOKEN) private storage: IStorage) {}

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
}
