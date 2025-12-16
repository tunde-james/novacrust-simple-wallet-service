import { Controller, Get, Logger, Param } from '@nestjs/common';

import { TransactionService } from './transaction.service';
import { TransactionResponseDto } from './dto/transaction-response.dto';

@Controller('transactions')
export class TransactionController {
  private readonly logger = new Logger(TransactionController.name);

  constructor(private readonly transactionService: TransactionService) {}

  @Get('wallet/:walletId')
  async getTransactionsByWalletId(
    @Param('walletId') walletId: string,
  ): Promise<TransactionResponseDto[]> {
    this.logger.log(`Fetching transaction for wallet: ${walletId}`);

    return await this.transactionService.getTransactionsByWalletId(walletId);
  }
}
