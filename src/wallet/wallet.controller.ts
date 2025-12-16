import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
  UseInterceptors,
} from '@nestjs/common';

import { TransferResult, WalletService } from './wallet.service';
import { createWalletDto } from './dto/create-wallet.dto';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { TransferDto } from './dto/transfer.dto';
import { IdempotencyInterceptor } from 'src/idempotency/idempotency.interceptor';

@Controller('wallet')
export class WalletController {
  private readonly logger = new Logger(WalletController.name);

  constructor(private readonly walletService: WalletService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: createWalletDto) {
    this.logger.log('Creating new wallet');

    return await this.walletService.create(dto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    this.logger.log(`Fetching wallet: ${id}`);

    return await this.walletService.findByIdWithTransactions(id);
  }

  @Post(':id/fund')
  @UseInterceptors(IdempotencyInterceptor)
  async fundWallet(
    @Param('id') id: string,
    @Body() dto: FundWalletDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    this.logger.log(`Funding wallet ${id} with ${dto.amount}`);

    return await this.walletService.fundWallet(id, dto, idempotencyKey);
  }

  @Post('transfer')
  @UseInterceptors(IdempotencyInterceptor)
  async transferFund(
    @Body() dto: TransferDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ): Promise<TransferResult> {
    this.logger.log(
      `Transferring ${dto.amount} from ${dto.fromWalletId} to ${dto.toWalletId}`,
    );

    return await this.walletService.transferFund(dto, idempotencyKey);
  }
}
