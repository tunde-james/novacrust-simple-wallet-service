import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
} from '@nestjs/common';
import { TransferResult, WalletService } from './wallet.service';
import { createWalletDto } from './dto/create-wallet.dto';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { TransferDto } from './dto/transfer.dto';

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
  async fundWallet(@Param('id') id: string, @Body() dto: FundWalletDto) {
    this.logger.log(`Funding wallet ${id} with ${dto.amount}`);

    return await this.walletService.fundWallet(id, dto);
  }

  @Post('transfer')
  async transferFund(@Body() dto: TransferDto): Promise<TransferResult> {
    this.logger.log(
      `Transferring ${dto.amount} from ${dto.fromWalletId} to ${dto.toWalletId}`,
    );

    return await this.walletService.transferFund(dto);
  }
}
